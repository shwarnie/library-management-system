import { useEffect, useRef, useState } from 'react';
import { loginWithGoogle } from '../services/api.js';
import {
  GOOGLE_SIGN_IN_CANCELLED,
  completeGoogleSignIn,
  isGoogleSignInConfigured,
  startGoogleSignIn,
} from '../services/supabaseClient.js';

/**
 * Google sign-in through Supabase Auth. The session token is exchanged with the
 * API, which decides the account and role from the verified email. Cancelling at
 * Google is not an error: it simply leaves the user on the page.
 */
function GoogleSignInButton({
  onAuthenticated,
  disabled = false,
  label = 'Continue with Google',
}) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const onAuthenticatedRef = useRef(onAuthenticated);

  useEffect(() => {
    onAuthenticatedRef.current = onAuthenticated;
  }, [onAuthenticated]);

  // Google sends the browser back to this page, so the exchange with the API
  // happens on load rather than inside a click handler.
  useEffect(() => {
    if (!isGoogleSignInConfigured) {
      return undefined;
    }

    let active = true;

    async function resumeSignIn() {
      let accessToken;
      try {
        accessToken = await completeGoogleSignIn();
      } catch (resumeError) {
        if (active && resumeError?.message !== GOOGLE_SIGN_IN_CANCELLED) {
          setError(resumeError?.message || 'Google sign-in failed. Please try again.');
        }
        return;
      }

      if (!accessToken) {
        return;
      }

      if (active) {
        setIsLoading(true);
      }

      try {
        const result = await loginWithGoogle(accessToken);
        if (active) {
          onAuthenticatedRef.current?.(result);
        }
      } catch (exchangeError) {
        if (active) {
          setError(exchangeError?.message || 'Google sign-in failed. Please try again.');
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    resumeSignIn();

    return () => {
      active = false;
    };
  }, []);

  if (!isGoogleSignInConfigured) {
    return null;
  }

  async function handleClick() {
    setError('');
    setIsLoading(true);

    try {
      // Navigates to Google; on return the effect above finishes the sign-in.
      await startGoogleSignIn();
    } catch (signInError) {
      if (signInError?.message !== GOOGLE_SIGN_IN_CANCELLED) {
        setError(signInError?.message || 'Google sign-in failed. Please try again.');
      }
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
