import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { login } from '../services/api.js';

function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const result = await login({ email: email.trim(), password });
      if (!result?.access_token) {
        throw new Error('The login response did not include an access token.');
      }
      window.localStorage.setItem('access_token', result.access_token);
      navigate(location.state?.from || '/', { replace: true });
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <section className="form-page" aria-labelledby="login-heading">
      <p className="eyebrow">WELCOME BACK</p>
      <h1 id="login-heading">Sign in to your library</h1>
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
      <p className="form-alternative">
        New to the library? <Link to="/register">Create an account</Link>
      </p>
      <p className="form-alternative">
        <Link to="/forgot-password">Forgot your password?</Link>
      </p>
    </section>
  );
}

export default LoginPage;
