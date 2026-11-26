import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import BookCover from '../components/BookCover.jsx';
import { ApiError, getBook } from '../services/api.js';

function BookDetail() {
  const { id } = useParams();
  const [result, setResult] = useState({
    requestKey: '',
    book: null,
    error: '',
    notFound: false,
  });
  const [retryCount, setRetryCount] = useState(0);
  const requestKey = `${id}:${retryCount}`;
  const loading = result.requestKey !== requestKey;
  const book = loading ? null : result.book;
  const error = loading ? '' : result.error;
  const notFound = !loading && result.notFound;

  useEffect(() => {
    const controller = new AbortController();

    getBook(id, { signal: controller.signal })
      .then((fetchedBook) => {
        setResult({
          requestKey,
          book: fetchedBook,
          error: '',
          notFound: false,
        });
      })
      .catch((fetchError) => {
        if (fetchError.name === 'AbortError') {
          return;
        }
        if (fetchError instanceof ApiError && fetchError.status === 404) {
          setResult({ requestKey, book: null, error: '', notFound: true });
        } else {
          setResult({
            requestKey,
            book: null,
            error: fetchError.message,
            notFound: false,
          });
        }
      });

    return () => controller.abort();
  }, [id, retryCount, requestKey]);

  if (loading) {
    return (
      <section className="detail-loading" aria-busy="true" aria-label="Loading book">
        <div className="skeleton skeleton-detail-cover" />
        <div className="detail-loading-copy">
          <div className="skeleton skeleton-pill" />
          <div className="skeleton skeleton-detail-title" />
          <div className="skeleton skeleton-author" />
          <div className="skeleton skeleton-description" />
          <div className="skeleton skeleton-description short" />
        </div>
      </section>
    );
  }

  if (notFound) {
    return (
      <section className="state-panel not-found">
        <p className="eyebrow">BOOK NOT FOUND</p>
        <h1>That title is not on our shelves.</h1>
        <p>It may have moved. Browse the catalog to find another story.</p>
        <Link className="button button-primary" to="/">
          Return to catalog
        </Link>
      </section>
    );
  }

  if (error) {
    return (
      <section className="state-panel error-panel" role="alert">
        <span className="state-icon" aria-hidden="true">
          !
        </span>
        <h1>We could not load this book</h1>
        <p>{error}</p>
        <button
          className="button button-primary"
          type="button"
          onClick={() => setRetryCount((count) => count + 1)}
        >
          Try again
        </button>
        <Link className="back-link" to="/">
          Back to catalog
        </Link>
      </section>
    );
  }

  const availableCopies = Number(book.availableCopies) || 0;
  const totalCopies = Number(book.totalCopies) || 0;

  return (
    <article className="book-detail">
      <Link className="back-link" to="/">
        <span aria-hidden="true">&larr;</span> Back to catalog
      </Link>

      <div className="detail-layout">
        <div className="detail-cover">
          <BookCover book={book} />
        </div>

        <div className="detail-copy">
          <span className="genre-pill">{book.genre?.name || 'Uncategorized'}</span>
          <p className="eyebrow detail-eyebrow">ON THE SHELF</p>
          <h1>{book.title}</h1>
          <p className="detail-author">by {book.author}</p>

          <div className="detail-description">
            <h2>About this book</h2>
            <p>{book.description || 'No description is available for this title yet.'}</p>
          </div>

          <dl className="book-facts">
            <div>
              <dt>ISBN</dt>
              <dd>{book.isbn}</dd>
            </div>
            <div>
              <dt>Available copies</dt>
              <dd>{availableCopies}</dd>
            </div>
            <div>
              <dt>Total copies</dt>
              <dd>{totalCopies}</dd>
            </div>
          </dl>

          <p className={`detail-availability ${availableCopies > 0 ? 'is-available' : 'is-unavailable'}`}>
            <span className="availability-dot" aria-hidden="true" />
            {availableCopies > 0
              ? 'Available to borrow'
              : 'Currently checked out'}
          </p>
          <Link className="button button-primary detail-return" to="/">
            Return to the catalog
          </Link>
        </div>
      </div>
    </article>
  );
}

export default BookDetail;
