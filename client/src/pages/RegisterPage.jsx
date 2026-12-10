import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import GoogleSignInButton from '../components/GoogleSignInButton.jsx';
import { register } from '../services/api.js';
import { storeAuthSession } from '../services/authSession.js';
import useDocumentTitle from '../utils/useDocumentTitle.js';

function RegisterPage() {
  useDocumentTitle('Create account');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    if (!name.trim() || !email.trim() || !password) {
      setError('Please complete every field.');
      return;
    }
    setIsLoading(true);

    try {
      const result = await register({
        name: name.trim(),
        email: email.trim(),
        password,
      });
      if (!result?.access_token) {
        throw new Error('The registration response did not include an access token.');
      }
      storeAuthSession(result);
      navigate('/login', {
        replace: true,
        state: { message: 'Your account was created. Sign in to continue.' },
      });
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setIsLoading(false);
    }
  }

  function handleGoogleAuthenticated(result) {
    setError('');
    try {
      if (!result?.access_token) {
        throw new Error('The sign-in response did not include an access token.');
      }
      storeAuthSession(result);
      navigate('/', { replace: true });
    } catch (signInError) {
      setError(signInError.message);
    }
  }

  return (
    <section className="form-page" aria-labelledby="register-heading">
      <p className="eyebrow">JOIN THE LIBRARY</p>
      <h1 id="register-heading">Create your account</h1>
      <form className="account-form" onSubmit={handleSubmit}>
        <label>
          Name
          <input
            type="text"
            name="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            autoComplete="name"
            required
          />
        </label>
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
            autoComplete="new-password"
            minLength={8}
            required
          />
        </label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="button button-primary" type="submit" disabled={isLoading}>
          {isLoading ? 'Creating account…' : 'Create account'}
        </button>
      </form>
      <GoogleSignInButton
        onAuthenticated={handleGoogleAuthenticated}
        disabled={isLoading}
        label="Sign up with Google"
      />
      <p className="form-alternative">
        Already registered? <Link to="/login">Sign in</Link>
      </p>
    </section>
  );
}

export default RegisterPage;
