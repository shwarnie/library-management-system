import { useState } from 'react';
import { Link } from 'react-router-dom';
import { forgotPassword } from '../services/api.js';
import useDocumentTitle from '../utils/useDocumentTitle.js';

function ForgotPasswordPage() {
  useDocumentTitle('Forgot password');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setMessage('');
    setIsLoading(true);

    try {
      const result = await forgotPassword(email.trim());
      setMessage(result.message);
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <section className="form-page" aria-labelledby="forgot-password-heading">
      <p className="eyebrow">ACCOUNT RECOVERY</p>
      <h1 id="forgot-password-heading">Reset your password</h1>
      <p>Enter your account email. If it exists, we will send a secure reset link.</p>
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
        {error && <p className="form-error" role="alert">{error}</p>}
        {message && <p className="form-success" role="status">{message}</p>}
        <button className="button button-primary" type="submit" disabled={isLoading}>
          {isLoading ? 'Sending link…' : 'Send reset link'}
        </button>
      </form>
      <p className="form-alternative">
        <Link to="/login">Back to sign in</Link>
      </p>
    </section>
  );
}

export default ForgotPasswordPage;
