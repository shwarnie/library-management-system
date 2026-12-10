const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

// The Firebase web config is public, but the button stays hidden until the
// project is wired up so an unconfigured deployment never shows a dead control.
export const isGoogleSignInConfigured = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.authDomain &&
    firebaseConfig.projectId &&
    firebaseConfig.appId,
);

export const GOOGLE_SIGN_IN_CANCELLED = 'cancelled';

function describeGoogleError(error) {
  switch (error?.code) {
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
    case 'auth/user-cancelled':
      return GOOGLE_SIGN_IN_CANCELLED;
    case 'auth/popup-blocked':
      return 'Your browser blocked the Google sign-in window. Allow pop-ups for this site and try again.';
    case 'auth/network-request-failed':
      return 'Could not reach Google. Check your connection and try again.';
    case 'auth/unauthorized-domain':
      return 'This site is not authorized for Google sign-in yet. Add it to the authorized domains in the Firebase console.';
    case 'auth/account-exists-with-different-credential':
      return 'An account with this email already exists. Sign in with your password instead.';
    case 'auth/operation-not-allowed':
    case 'auth/invalid-api-key':
    case 'auth/configuration-not-found':
      return 'Google sign-in is not fully configured yet. Please use email and password for now.';
    default:
      return 'Google sign-in failed. Please try again.';
  }
}

/**
 * Opens the Google popup and returns a fresh Firebase ID token. The token is
 * exchanged with the API for the library session; nothing else from the
 * Firebase user object is trusted by the server.
 */
export async function getGoogleIdToken() {
  if (!isGoogleSignInConfigured) {
    throw new Error(
      'Google sign-in is not configured. Add the VITE_FIREBASE_* values to client/.env.',
    );
  }

  const [{ getApps, initializeApp }, { GoogleAuthProvider, getAuth, signInWithPopup }] =
    await Promise.all([import('firebase/app'), import('firebase/auth')]);

  const app = getApps()[0] ?? initializeApp(firebaseConfig);
  const auth = getAuth(app);

  try {
    const credential = await signInWithPopup(auth, new GoogleAuthProvider());
    return await credential.user.getIdToken();
  } catch (error) {
    throw new Error(describeGoogleError(error));
  }
}
