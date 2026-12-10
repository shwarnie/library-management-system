const ACCESS_TOKEN_KEY = 'access_token';
const REFRESH_TOKEN_KEY = 'refresh_token';
const AUTH_USER_KEY = 'auth_user';
const ROLES = ['PATRON', 'LIBRARIAN'];

function decodePayload(token) {
  if (typeof token !== 'string') {
    return null;
  }

  const payloadPart = token.split('.')[1];
  if (!payloadPart) {
    return null;
  }

  try {
    const base64 = payloadPart.replace(/-/g, '+').replace(/_/g, '/');
    const paddedBase64 = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=');
    const payload = JSON.parse(window.atob(paddedBase64));
    return payload && typeof payload === 'object' ? payload : null;
  } catch {
    return null;
  }
}

export function decodeAccessToken(token) {
  return decodePayload(token);
}

export function getAccessToken() {
  return window.localStorage.getItem(ACCESS_TOKEN_KEY);
}

export function getRefreshToken() {
  return window.localStorage.getItem(REFRESH_TOKEN_KEY);
}

export function storeAuthSession(response) {
  const token = response?.access_token;
  const claims = decodePayload(token);
  if (
    !claims ||
    typeof claims.exp !== 'number' ||
    !Number.isSafeInteger(claims.sub) ||
    !ROLES.includes(claims.role)
  ) {
    throw new Error('The login response contained an invalid authentication token.');
  }

  if (response.user?.role && response.user.role !== claims.role) {
    throw new Error('The login response contained inconsistent role information.');
  }

  const user = {
    ...(response.user && typeof response.user === 'object' ? response.user : {}),
    id: response.user?.id ?? claims.sub,
    email: response.user?.email ?? claims.email,
    role: claims.role,
  };

  window.localStorage.setItem(ACCESS_TOKEN_KEY, token);
  if (typeof response.refresh_token === 'string' && response.refresh_token) {
    window.localStorage.setItem(REFRESH_TOKEN_KEY, response.refresh_token);
  }
  window.localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
}

export function getAuthSession() {
  const token = getAccessToken();
  const claims = decodePayload(token);
  if (
    !claims ||
    typeof claims.exp !== 'number' ||
    !Number.isSafeInteger(claims.sub) ||
    !ROLES.includes(claims.role)
  ) {
    return null;
  }

  const isExpired = claims.exp * 1000 <= Date.now();
  // An expired access token is still usable for UI gating while a refresh
  // token can mint a new one. The API authorises every request independently,
  // so this only decides what to render.
  if (isExpired && !getRefreshToken()) {
    return null;
  }

  let storedUser = {};
  try {
    const parsedUser = JSON.parse(window.localStorage.getItem(AUTH_USER_KEY) || '{}');
    if (parsedUser && typeof parsedUser === 'object') {
      storedUser = parsedUser;
    }
  } catch {
    storedUser = {};
  }

  return {
    accessToken: token,
    claims,
    isExpired,
    user: {
      ...storedUser,
      id: claims.sub,
      email: claims.email,
      role: claims.role,
    },
  };
}

export function clearAuthSession() {
  window.localStorage.removeItem(ACCESS_TOKEN_KEY);
  window.localStorage.removeItem(REFRESH_TOKEN_KEY);
  window.localStorage.removeItem(AUTH_USER_KEY);
}
