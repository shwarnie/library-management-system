import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { resetPassword } from '../services/api.js';
import useDocumentTitle from '../utils/useDocumentTitle.js';

function ResetPasswordPage() {
  useDocumentTitle('Reset password');
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token')?.trim() ?? '';
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  async function submit(event) {
    event.preventDefault();
    setError('');
    if (!token) {
      setError('This reset link is missing a token.');
      return;
    }
    if (password.length < 8) {
      setError('Your password must be at least 8 characters.');
      return;
    }
    if (password !== confirmation) {
      setError('Passwords do not match.');
      return;
    }

    setIsLoading(true);
    try {
      await resetPassword(token, password);
      navigate('/login', {
        replace: true,
        state: { message: 'Your password was updated. Sign in to continue.' },
      });
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <section className="form-page" aria-labelledby="reset-password-heading">
      <p className="eyebrow">CHOOSE A NEW PASSWORD</p>
      <h1 id="reset-password-heading">Password reset</h1>
      <form className="account-form" onSubmit={submit}>
        <label>
          New password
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
        <label>
          Confirm password
          <input
            type="password"
            name="confirmation"
            value={confirmation}
            onChange={(event) => setConfirmation(event.target.value)}
            autoComplete="new-password"
            minLength={8}
            required
          />
        </label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="button button-primary" type="submit" disabled={isLoading}>
          {isLoading ? 'Updating password…' : 'Update password'}
        </button>
      </form>
      <p className="form-alternative">
        <Link to="/login">Back to sign in</Link>
      </p>
    </section>
  );
}

export default ResetPasswordPage;
