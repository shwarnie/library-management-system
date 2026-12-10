import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import GoogleSignInButton from '../components/GoogleSignInButton.jsx';
import { login } from '../services/api.js';
import { decodeAccessToken, storeAuthSession } from '../services/authSession.js';
import useDocumentTitle from '../utils/useDocumentTitle.js';

function LoginPage({ adminOnly = false }) {
  useDocumentTitle('Sign in');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  function completeSignIn(result) {
    if (!result?.access_token) {
      throw new Error('The login response did not include an access token.');
    }
    const tokenRole = decodeAccessToken(result.access_token)?.role;
    const responseRole = result.user?.role;
    if (responseRole && tokenRole && responseRole !== tokenRole) {
      throw new Error('The login response contained inconsistent role information.');
    }
    if (adminOnly && (responseRole ?? tokenRole) !== 'LIBRARIAN') {
      throw new Error(
        'This account does not have librarian access. Confirm the API is using the database where this account is assigned LIBRARIAN.',
      );
    }
    storeAuthSession(result);
    navigate(location.state?.from || (adminOnly ? '/admin' : '/'), {
      replace: true,
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      completeSignIn(await login({ email: email.trim(), password }));
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setIsLoading(false);
    }
  }

  function handleGoogleAuthenticated(result) {
    setError('');
    try {
      completeSignIn(result);
    } catch (signInError) {
      setError(signInError.message);
    }
  }

  return (
    <section className="form-page" aria-labelledby="login-heading">
      <p className="eyebrow">{adminOnly ? 'LIBRARIAN ACCESS' : 'WELCOME BACK'}</p>
      <h1 id="login-heading">
        {adminOnly ? 'Librarian sign in' : 'Sign in to your library'}
      </h1>
      {adminOnly && (
        <p>Use your librarian account to access administration tools.</p>
      )}
      {location.state?.message && (
        <p className="form-success" role="status">{location.state.message}</p>
      )}
      <form className="account-form" onSubmit={handleSubmit}>
        <label>
          Email
          <input
            type="email"
            name="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
            required
          />
        </label>
        <label>
          Password
          <input
            type="password"
            name="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="current-password"
            minLength={8}
            required
          />
        </label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="button button-primary" type="submit" disabled={isLoading}>
          {isLoading ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
      <GoogleSignInButton
        onAuthenticated={handleGoogleAuthenticated}
        disabled={isLoading}
        label="Continue with Google"
      />
      <p className="form-alternative">
        New to the library? <Link to="/register">Create an account</Link>
      </p>
      <p className="form-alternative">
        <Link to="/forgot-password">Forgot your password?</Link>
      </p>
      {adminOnly && (
        <p className="form-alternative">
          Not a librarian? <Link to="/login">Sign in to the library</Link>
        </p>
      )}
    </section>
  );
}

export default LoginPage;
