import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';
import { createBorrowRequests, getMyBorrowRequests } from '../services/api.js';
import useDocumentTitle from '../utils/useDocumentTitle.js';

function BorrowRequestPage() {
  useDocumentTitle('Request books');
  const { books } = useReadingList();
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [requests, setRequests] = useState([]);
  const [trackingError, setTrackingError] = useState('');

  useEffect(() => {
    getMyBorrowRequests()
      .then(setRequests)
      .catch((error) => setTrackingError(error.message));
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setMessage('');

    if (books.length === 0) {
      setError('Add at least one book to your reading list first.');
      return;
    }

    setIsSubmitting(true);
    try {
      const requests = await createBorrowRequests(books.map((book) => book.id));
      setMessage(
        `${requests.length} borrow ${requests.length === 1 ? 'request was' : 'requests were'} submitted.`,
      );
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="form-page" aria-labelledby="borrow-heading">
      <p className="eyebrow">BORROW A BOOK</p>
      <h1 id="borrow-heading">Request books from your reading list</h1>
      {books.length > 0 ? (
        <ul className="borrow-book-list">
          {books.map((book) => (
            <li key={book.id}>
              <strong>{book.title}</strong>
              <span> by {book.author}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p>Your reading list is empty.</p>
      )}
      {error && <p className="form-error" role="alert">{error}</p>}
      {message && <p className="form-success" role="status">{message}</p>}
      {trackingError && <p className="form-error" role="alert">{trackingError}</p>}
      <form className="account-form" onSubmit={handleSubmit}>
        <button
          className="button button-primary"
          type="submit"
          disabled={books.length === 0 || isSubmitting}
        >
          {isSubmitting ? 'Submitting…' : 'Submit borrow requests'}
        </button>
      </form>
      {requests.length > 0 && (
        <section className="borrow-tracking" aria-labelledby="borrow-tracking-heading">
          <h2 id="borrow-tracking-heading">Your request status</h2>
          <ul>
            {requests.map((request) => (
              <li key={request.id}>
                <strong>{request.bookTitle}</strong>
                <span>{request.status}</span>
                {request.dueDate && (
                  <small>
                    Due {new Date(request.dueDate).toLocaleDateString()}
                  </small>
                )}
                {request.fineAmount > 0 && (
                  <small>Fine: {request.fineAmount}</small>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
      <p className="form-alternative">
        <Link to="/">Return to the catalog</Link>
      </p>
    </section>
  );
}

export default BorrowRequestPage;
