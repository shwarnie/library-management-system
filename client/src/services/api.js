const API_BASE_URL = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, '');

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function request(
  path,
  { signal, method = 'GET', body, authenticated = false } = {},
) {
  if (!API_BASE_URL) {
    throw new Error('VITE_API_URL is missing. Set it in client/.env.');
  }

  let response;
  try {
    const headers = { Accept: 'application/json' };
    if (body !== undefined) {
      headers['Content-Type'] = 'application/json';
    }
    if (authenticated) {
      const token = window.localStorage.getItem('access_token');
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
    }
    response = await fetch(`${API_BASE_URL}${path}`, {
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

export async function getBooks({ search = '', genreId = '' } = {}, options = {}) {
  const query = new URLSearchParams({ page: '1', limit: '100' });
  if (search.trim()) {
    query.set('search', search.trim());
  }
  if (genreId) {
    query.set('genreId', genreId);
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

export function login(credentials) {
  return request('/auth/login', { method: 'POST', body: credentials });
}

export function register(details) {
  return request('/auth/register', { method: 'POST', body: details });
}

export async function getSpaces(options = {}) {
  const spaces = await request('/spaces', options);
  if (!Array.isArray(spaces)) {
    throw new Error('The spaces endpoint returned an unexpected response.');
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
