import {
  clearAuthSession,
  decodeAccessToken,
  getAccessToken,
  getRefreshToken,
  storeAuthSession,
} from './authSession.js';

const API_BASE_URL = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, '');
const REFRESH_WINDOW_MS = 60_000;

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

let refreshInFlight = null;

/**
 * Exchanges the stored refresh token for a new token pair. Concurrent callers
 * share one request so a page with several fetches refreshes only once.
 * Returns false when there is no usable session left.
 */
function refreshSession() {
  const refreshToken = getRefreshToken();
  if (!refreshToken) {
    return Promise.resolve(false);
  }

  if (!refreshInFlight) {
    refreshInFlight = (async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
          method: 'POST',
          headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
          body: JSON.stringify({ refreshToken }),
        });
        if (!response.ok) {
          clearAuthSession();
          return false;
        }
        storeAuthSession(await response.json());
        return true;
      } catch {
        return false;
      } finally {
        refreshInFlight = null;
      }
    })();
  }

  return refreshInFlight;
}

function accessTokenNeedsRefresh(token) {
  const claims = decodeAccessToken(token);
  if (!claims || typeof claims.exp !== 'number') {
    return true;
  }
  return claims.exp * 1000 - Date.now() <= REFRESH_WINDOW_MS;
}

async function request(path, options = {}) {
  if (options.authenticated) {
    const token = getAccessToken();
    if ((!token || accessTokenNeedsRefresh(token)) && getRefreshToken()) {
      await refreshSession();
    }
  }

  const response = await send(path, options);

  // A token can also be revoked server-side (role change, password reset), so
  // retry once on 401 when a refresh token is available.
  if (response.status === 401 && options.authenticated && getRefreshToken()) {
    if (await refreshSession()) {
      return readResponse(await send(path, options));
    }
  }

  return readResponse(response);
}

async function send(
  path,
  { signal, method = 'GET', body, authenticated = false } = {},
) {
  if (!API_BASE_URL) {
    throw new Error('VITE_API_URL is missing. Set it in client/.env.');
  }

  try {
    const headers = { Accept: 'application/json' };
    if (body !== undefined) {
      headers['Content-Type'] = 'application/json';
    }
    if (authenticated) {
      const token = getAccessToken();
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
    }
    return await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
    });
  } catch (error) {
    if (error.name === 'AbortError') {
      throw error;
    }

    throw new Error(
      `Could not connect to the library API at ${API_BASE_URL}. Check that the backend is running.`,
    );
  }
}

async function readResponse(response) {

  let data;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const message = Array.isArray(data?.message)
      ? data.message.join(', ')
      : data?.message || response.statusText;
    throw new ApiError(message || 'The API request failed.', response.status);
  }

  return data;
}

export async function getBooks(
  { search = '', genreId = '', digital } = {},
  options = {},
) {
  const query = new URLSearchParams({ page: '1', limit: '100' });
  if (search.trim()) {
    query.set('search', search.trim());
  }
  if (genreId) {
    query.set('genreId', genreId);
  }
  if (digital !== undefined && digital !== null && digital !== '') {
    query.set('digital', String(digital));
  }

  const books = await request(`/books?${query.toString()}`, options);
  if (!Array.isArray(books)) {
    throw new Error('The books endpoint returned an unexpected response.');
  }
  return books;
}

export async function getGenres(options = {}) {
  const genres = await request('/genres', options);
  if (!Array.isArray(genres)) {
    throw new Error('The genres endpoint returned an unexpected response.');
  }
  return genres;
}

export function getBook(id, options = {}) {
  return request(`/books/${encodeURIComponent(id)}`, options);
}

export async function getBookRecommendations(id, options = {}) {
  const recommendations = await request(
    `/books/${encodeURIComponent(id)}/recommendations`,
    options,
  );
  if (!Array.isArray(recommendations)) {
    throw new Error('The recommendations endpoint returned an unexpected response.');
  }
  return recommendations;
}

export function login(credentials) {
  return request('/auth/login', { method: 'POST', body: credentials });
}

export function loginWithGoogle(accessToken) {
  return request('/auth/google', { method: 'POST', body: { accessToken } });
}

export function register(details) {
  return request('/auth/register', { method: 'POST', body: details });
}

export async function logout() {
  const refreshToken = getRefreshToken();
  try {
    if (refreshToken) {
      await request('/auth/logout', {
        method: 'POST',
        body: { refreshToken },
        authenticated: true,
      });
    }
  } finally {
    clearAuthSession();
  }
}

export function forgotPassword(email) {
  return request('/auth/forgot-password', {
    method: 'POST',
    body: { email },
  });
}

export function resetPassword(token, password) {
  return request('/auth/reset-password', {
    method: 'POST',
    body: { token, password },
  });
}

export async function getSpaces(options = {}) {
  const spaces = await request('/spaces', options);
  if (!Array.isArray(spaces)) {
    throw new Error('The spaces endpoint returned an unexpected response.');
  }
  return spaces;
}

export async function getAvailableSpaces(filters = {}, options = {}) {
  const query = new URLSearchParams();
  if (filters.date) query.set('date', filters.date);
  if (filters.startTime) query.set('startTime', filters.startTime);
  if (filters.endTime) query.set('endTime', filters.endTime);
  if (filters.occupants) query.set('occupants', String(filters.occupants));
  if (filters.type) query.set('type', filters.type);
  if (filters.noPreference) query.set('noPreference', 'true');
  const spaces = await request(`/spaces/available?${query.toString()}`, options);
  if (!Array.isArray(spaces)) {
    throw new Error('The available spaces endpoint returned an unexpected response.');
  }
  return spaces;
}

export function createBorrowRequests(bookIds) {
  return request('/borrow-requests', {
    method: 'POST',
    body: { bookIds },
    authenticated: true,
  });
}

export function createSpaceBooking(booking) {
  return request('/bookings', {
    method: 'POST',
    body: booking,
    authenticated: true,
  });
}

export async function getMyBookings(options = {}) {
  const bookings = await request('/bookings/my', { ...options, authenticated: true });
  if (!Array.isArray(bookings)) {
    throw new Error('The bookings endpoint returned an unexpected response.');
  }
  return bookings;
}

export function cancelSpaceBooking(id, reason) {
  return request(`/bookings/${encodeURIComponent(id)}/cancel`, {
    method: 'PATCH',
    body: { reason },
    authenticated: true,
  });
}

export function rescheduleSpaceBooking(id, payload) {
  return request(`/bookings/${encodeURIComponent(id)}/reschedule`, {
    method: 'PATCH',
    body: payload,
    authenticated: true,
  });
}

export function getPatronDashboard(options = {}) {
  return request('/users/dashboard', { ...options, authenticated: true });
}

export function getBookReviews(bookId) {
  return request(`/books/${encodeURIComponent(bookId)}/reviews`);
}

export function createBookReview(bookId, review) {
  return request(`/books/${encodeURIComponent(bookId)}/reviews`, {
    method: 'POST',
    body: review,
    authenticated: true,
  });
}

export function updateBookReview(bookId, reviewId, review) {
  return request(
    `/books/${encodeURIComponent(bookId)}/reviews/${encodeURIComponent(reviewId)}`,
    {
      method: 'PATCH',
      body: review,
      authenticated: true,
    },
  );
}

export function getMyBorrowRequests() {
  return request('/borrow-requests/my', { authenticated: true });
}

export function getAdminBorrowRequests() {
  return request('/admin/borrow-requests', { authenticated: true });
}

export function refreshAdminOverdueFines() {
  return request('/admin/borrow-requests/refresh-overdue', {
    method: 'POST',
    authenticated: true,
  });
}

export function updateBorrowRequestStatus(id, status) {
  return request(`/borrow-requests/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: { status },
    authenticated: true,
  });
}

export function getAdminBookings(filters = {}) {
  const query = new URLSearchParams();
  if (filters.date) query.set('date', filters.date);
  if (filters.status) query.set('status', filters.status);
  const suffix = query.toString() ? `?${query.toString()}` : '';
  return request(`/admin/bookings${suffix}`, { authenticated: true });
}

export function updateBookingStatus(id, status) {
  return request(`/admin/bookings/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: { status },
    authenticated: true,
  });
}

export function getAdminSpaces() {
  return request('/admin/spaces', { authenticated: true });
}

export function getAdminSpace(id) {
  return request(`/admin/spaces/${encodeURIComponent(id)}`, { authenticated: true });
}

export function createAdminSpace(space) {
  return request('/admin/spaces', {
    method: 'POST',
    body: space,
    authenticated: true,
  });
}

export function updateAdminSpace(id, space) {
  return request(`/admin/spaces/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: space,
    authenticated: true,
  });
}

export function submitContactMessage(message) {
  return request('/contact', {
    method: 'POST',
    body: message,
  });
}

export function getNotifications() {
  return request('/users/notifications', { authenticated: true });
}

export function markNotificationRead(id) {
  return request(`/users/notifications/${encodeURIComponent(id)}/read`, {
    method: 'PATCH',
    authenticated: true,
  });
}

export function getUserProfile(options = {}) {
  return request('/users/profile', {
    ...options,
    authenticated: true,
  });
}

export const getProfile = getUserProfile;
export const getMyProfile = getUserProfile;
export const fetchProfile = getUserProfile;
export const fetchUserProfile = getUserProfile;
export const loadProfile = getUserProfile;
