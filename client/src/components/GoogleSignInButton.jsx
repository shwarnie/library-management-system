import { useState } from 'react';
import { loginWithGoogle } from '../services/api.js';
import {
  GOOGLE_SIGN_IN_CANCELLED,
  getGoogleIdToken,
  isGoogleSignInConfigured,
} from '../services/firebaseClient.js';

/**
 * Google sign-in via Firebase. The ID token is exchanged with the API, which
 * decides the account and role from the verified email. Cancelling the popup is
 * not an error: it simply leaves the user on the page.
 */
function GoogleSignInButton({
  onAuthenticated,
  disabled = false,
  label = 'Continue with Google',
}) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isGoogleSignInConfigured) {
    return null;
  }

  async function handleClick() {
    setError('');
    setIsLoading(true);

    try {
      const idToken = await getGoogleIdToken();
      const result = await loginWithGoogle(idToken);
      onAuthenticated?.(result);
    } catch (signInError) {
      if (signInError?.message !== GOOGLE_SIGN_IN_CANCELLED) {
        setError(signInError?.message || 'Google sign-in failed. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="google-sign-in">
      <p className="form-divider" aria-hidden="true">
        or
      </p>
      <button
        type="button"
        className="button button-secondary google-sign-in-button"
        onClick={handleClick}
        disabled={disabled || isLoading}
        aria-busy={isLoading}
      >
        <svg className="google-sign-in-mark" viewBox="0 0 18 18" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.91c1.7-1.57 2.69-3.88 2.69-6.62Z"
          />
          <path
            fill="#34A853"
            d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.91-2.26c-.81.54-1.84.86-3.05.86-2.35 0-4.34-1.58-5.05-3.71H.96v2.33A9 9 0 0 0 9 18Z"
          />
          <path
            fill="#FBBC05"
            d="M3.95 10.71a5.4 5.4 0 0 1 0-3.42V4.96H.96a9 9 0 0 0 0 8.08l2.99-2.33Z"
          />
          <path
            fill="#EA4335"
            d="M9 3.58c1.32 0 2.51.45 3.44 1.35l2.58-2.58A9 9 0 0 0 .96 4.96l2.99 2.33C4.66 5.16 6.65 3.58 9 3.58Z"
          />
        </svg>
        {isLoading ? 'Connecting…' : label}
      </button>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export default GoogleSignInButton;
