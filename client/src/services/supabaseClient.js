const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim().replace(/\/+$/, '');
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();

// The Supabase URL and publishable key are public identifiers, but the button
// stays hidden until they are set so an unconfigured deployment never shows a
// dead control.
export const isGoogleSignInConfigured = Boolean(supabaseUrl && supabaseKey);

export const GOOGLE_SIGN_IN_CANCELLED = 'cancelled';

let clientPromise = null;

async function getClient() {
  if (!isGoogleSignInConfigured) {
    throw new Error(
      'Google sign-in is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY to client/.env.',
    );
  }

  if (!clientPromise) {
    clientPromise = import('@supabase/supabase-js').then(({ createClient }) =>
      createClient(supabaseUrl, supabaseKey, {
        auth: {
          // PKCE is the browser-safe flow: the token never travels in the URL
          // fragment that another script or a referrer could read.
          flowType: 'pkce',
          detectSessionInUrl: true,
          persistSession: true,
        },
      }),
    );
  }

  return clientPromise;
}

function describeSignInError(error) {
  const message = String(error?.message ?? '').toLowerCase();

  if (error?.code === 'provider_not_enabled' || message.includes('provider is not enabled')) {
    return 'Google sign-in is not enabled yet. Turn on the Google provider in Supabase.';
  }
  if (message.includes('redirect') || message.includes('url is not allowed')) {
    return 'This site is not authorized for Google sign-in yet. Add it to the redirect URLs in Supabase.';
  }
  if (error?.name === 'AuthRetryableFetchError' || message.includes('fetch')) {
    return 'Could not reach Google. Check your connection and try again.';
  }
  return 'Google sign-in could not be started. Please try again.';
}

function authParams() {
  if (typeof window === 'undefined') {
    return new URLSearchParams();
  }
  const query = new URLSearchParams(window.location.search);
  const hash = new URLSearchParams(window.location.hash.replace(/^#/, ''));
  return new URLSearchParams([...query, ...hash]);
}

/** True when the browser came back from Google with a code or an error. */
export function hasGoogleRedirect() {
  const params = authParams();
  return params.has('code') || params.has('error');
}

function clearAuthParams() {
  if (typeof window === 'undefined') {
    return;
  }
  const url = new URL(window.location.href);
  for (const key of ['code', 'error', 'error_description', 'error_code', 'state']) {
    url.searchParams.delete(key);
  }
  url.hash = '';
  window.history.replaceState({}, '', `${url.pathname}${url.search}`);
}

/**
 * Sends the browser to Google through Supabase. The page reloads afterwards, so
 * this function does not return on success: finishing the sign-in is the job of
 * completeGoogleSignIn on the next page load.
 */
export async function startGoogleSignIn() {
  const supabase = await getClient();
  const redirectTo = `${window.location.origin}${window.location.pathname}`;

  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo, queryParams: { prompt: 'select_account' } },
  });

  if (error) {
    throw new Error(describeSignInError(error));
  }
}

/**
 * Finishes a sign-in the user started before the redirect to Google. Returns the
 * Supabase session token to exchange with the API, or null when there is nothing
 * to resume. Cancelling at Google's consent screen is not an error.
 */
export async function completeGoogleSignIn() {
  if (!hasGoogleRedirect()) {
    return null;
  }

  const errorCode = authParams().get('error') ?? authParams().get('error_code');
  clearAuthParams();

  if (errorCode) {
    if (errorCode === 'access_denied') {
      throw new Error(GOOGLE_SIGN_IN_CANCELLED);
    }
    throw new Error('Google sign-in was cancelled. Please try again.');
  }

  const supabase = await getClient();
  const { data, error } = await supabase.auth.getSession();

  if (error) {
    throw new Error(describeSignInError(error));
  }

  const accessToken = data?.session?.access_token;
  if (!accessToken) {
    // The code was present but could not be exchanged, so nothing usable is
    // left in the URL. Treat it as a cancelled attempt rather than an error.
    throw new Error(GOOGLE_SIGN_IN_CANCELLED);
  }

  // The library API issues its own session, so the Supabase session is dropped
  // rather than left behind in local storage.
  await supabase.auth.signOut({ scope: 'local' });

  return accessToken;
}
