import { useState } from 'react';
import { submitContactMessage } from '../services/api.js';
import useDocumentTitle from '../utils/useDocumentTitle.js';

const EMAIL_PATTERN = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;

function validate(values) {
  const errors = {};
  if (!values.name.trim() || values.name.trim().length < 2) {
    errors.name = 'Please enter your full name.';
  }
  if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }
  if (!values.subject.trim() || values.subject.trim().length < 3) {
    errors.subject = 'Please enter a subject.';
  }
  if (!values.message.trim() || values.message.trim().length < 10) {
    errors.message = 'Please enter a message of at least 10 characters.';
  }
  return errors;
}

export default function ContactPage() {
  useDocumentTitle('Contact us');
  const [values, setValues] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState('');
  const [submitError, setSubmitError] = useState('');

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = validate(values);
    setErrors(nextErrors);
    setSuccess('');
    setSubmitError('');

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setSubmitting(true);
    try {
      await submitContactMessage({
        name: values.name.trim(),
        email: values.email.trim(),
        subject: values.subject.trim(),
        message: values.message.trim(),
      });
      setSuccess('Your message was sent. We will get back to you soon.');
      setValues({ name: '', email: '', subject: '', message: '' });
    } catch (error) {
      setSubmitError(error.message || 'Could not send your message.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="form-page" aria-labelledby="contact-heading">
      <p className="eyebrow">GET IN TOUCH</p>
      <h1 id="contact-heading">Contact us</h1>
      <p>
        Have a question about borrowing, digital reading or the library? Send us
        a message.
      </p>

      <dl className="contact-details">
        {import.meta.env.VITE_LIBRARY_EMAIL && (
          <div>
            <dt>Email</dt>
            <dd>
              <a href={`mailto:${import.meta.env.VITE_LIBRARY_EMAIL}`}>
                {import.meta.env.VITE_LIBRARY_EMAIL}
              </a>
            </dd>
          </div>
        )}
        {import.meta.env.VITE_LIBRARY_PHONE && (
          <div>
            <dt>Phone</dt>
            <dd>{import.meta.env.VITE_LIBRARY_PHONE}</dd>
          </div>
        )}
        {import.meta.env.VITE_LIBRARY_LOCATION && (
          <div>
            <dt>Location</dt>
            <dd>{import.meta.env.VITE_LIBRARY_LOCATION}</dd>
          </div>
        )}
        {!import.meta.env.VITE_LIBRARY_EMAIL &&
          !import.meta.env.VITE_LIBRARY_PHONE &&
          !import.meta.env.VITE_LIBRARY_LOCATION && (
            <div>
              <dt>Contact</dt>
              <dd>Contact details are available at the library desk.</dd>
            </div>
          )}
      </dl>

      {success && <p className="form-success" role="status">{success}</p>}
      {submitError && <p className="form-error" role="alert">{submitError}</p>}

      <form className="account-form" onSubmit={handleSubmit} noValidate>
        <label>
          Full name
          <input
            type="text"
            name="name"
            value={values.name}
            onChange={handleChange}
            required
            minLength={2}
          />
          {errors.name && <span className="form-error">{errors.name}</span>}
        </label>
        <label>
          Email address
          <input
            type="email"
            name="email"
            value={values.email}
            onChange={handleChange}
            required
          />
          {errors.email && <span className="form-error">{errors.email}</span>}
        </label>
        <label>
          Subject
          <input
            type="text"
            name="subject"
            value={values.subject}
            onChange={handleChange}
            required
            minLength={3}
          />
          {errors.subject && <span className="form-error">{errors.subject}</span>}
        </label>
        <label>
          Message
          <textarea
            name="message"
            value={values.message}
            onChange={handleChange}
            rows={5}
            required
            minLength={10}
          />
          {errors.message && <span className="form-error">{errors.message}</span>}
        </label>
        <button className="button button-primary" type="submit" disabled={submitting}>
          {submitting ? 'Sending…' : 'Send message'}
        </button>
      </form>
    </section>
  );
}
