import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import BookCover from '../components/BookCover.jsx';
import BookRecommendations from '../components/BookRecommendations.jsx';
import {
  ApiError,
  createBookReview,
  createBorrowRequests,
  getBook,
  getBookReviews,
  getMyBorrowRequests,
  updateBookReview,
} from '../services/api.js';
import { getAuthSession } from '../services/authSession.js';
import useDocumentTitle from '../utils/useDocumentTitle.js';

function BookDetail() {
  const { id } = useParams();
  const [result, setResult] = useState({
    requestKey: '',
    book: null,
    error: '',
    notFound: false,
  });
  const [retryCount, setRetryCount] = useState(0);
  const [reviewSummary, setReviewSummary] = useState({
    averageRating: 0,
    reviewCount: 0,
    reviews: [],
  });
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewError, setReviewError] = useState('');
    const [reviewMessage, setReviewMessage] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [borrowMessage, setBorrowMessage] = useState('');
  const [borrowError, setBorrowError] = useState('');
  const [submittingBorrow, setSubmittingBorrow] = useState(false);
  const [myRequests, setMyRequests] = useState([]);
  const navigate = useNavigate();
  const location = useLocation();
  const requestKey = `${id}:${retryCount}`;
  const loading = result.requestKey !== requestKey;
  const book = loading ? null : result.book;
  const error = loading ? '' : result.error;
  const notFound = !loading && result.notFound;
  useDocumentTitle(book?.title || 'Book details');

  useEffect(() => {
    const controller = new AbortController();

    Promise.all([
      getBook(id, { signal: controller.signal }),
      getBookReviews(id),
    ])
            .then(([fetchedBook, fetchedReviews]) => {
        setResult({
          requestKey,
          book: fetchedBook,
          error: '',
          notFound: false,
        });
        setReviewSummary(fetchedReviews);
        if (window.localStorage.getItem('access_token')) {
          getMyBorrowRequests()
            .then(setMyRequests)
            .catch(() => setMyRequests([]));
        }
        const existing = fetchedReviews.reviews.find((review) =>
          String(review.userId) === String(getCurrentUserId()),
        );
        if (existing) {
          setRating(existing.rating);
          setComment(existing.comment || '');
        }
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

  function getCurrentUserId() {
    const token = window.localStorage.getItem('access_token');
    if (!token) return null;
    try {
      const payload = token.split('.')[1];
      if (!payload) return null;
      return JSON.parse(window.atob(payload.replace(/-/g, '+').replace(/_/g, '/'))).sub;
    } catch {
      return null;
    }
  }

  async function handleReviewSubmit(event) {
    event.preventDefault();
    setReviewError('');
    setReviewMessage('');
    setSubmittingReview(true);

    try {
      const existing = reviewSummary.reviews.find(
        (review) => String(review.userId) === String(getCurrentUserId()),
      );
      if (existing) {
        await updateBookReview(id, existing.id, { rating, comment: comment.trim() });
        setReviewMessage('Your review was updated.');
      } else {
        await createBookReview(id, { rating, comment: comment.trim() });
        setReviewMessage('Your review was published.');
      }
      const refreshed = await getBookReviews(id);
      setReviewSummary(refreshed);
      setRetryCount((count) => count + 1);
    } catch (submitError) {
      setReviewError(submitError.message);
    } finally {
      setSubmittingReview(false);
    }
  }

  const authSession = getAuthSession();
  const isAuthenticated = Boolean(authSession);
  const availableCopies = book ? Number(book.availableCopies) || 0 : 0;
  const totalCopies = book ? Number(book.totalCopies) || 0 : 0;
  const activeRequest = myRequests.find((request) => {
    if (String(request.bookId) !== String(id)) return false;
    return ['REQUESTED', 'APPROVED', 'BORROWED', 'OVERDUE'].includes(
      request.status,
    );
  });

  async function handleBorrowRequest() {
    setBorrowMessage('');
    setBorrowError('');

    if (!isAuthenticated) {
      navigate('/login', { state: { from: location } });
      return;
    }

    setSubmittingBorrow(true);
    try {
      await createBorrowRequests([Number(id)]);
      setBorrowMessage(
        'Your borrow request was submitted. A librarian will review it.',
      );
      const refreshed = await getMyBorrowRequests();
      setMyRequests(refreshed);
    } catch (submitError) {
      setBorrowError(submitError.message);
    } finally {
      setSubmittingBorrow(false);
    }
  }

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
            <p>
              {book.summary ||
                book.description ||
                'No description is available for this title yet.'}
            </p>
            {book.summary && book.description && book.summary !== book.description && (
              <p className="detail-description-secondary">{book.description}</p>
            )}
          </div>

          <dl className="book-facts">
            <div>
              <dt>ISBN</dt>
              <dd>{book.isbn}</dd>
            </div>
            {book.publisher && (
              <div>
                <dt>Publisher</dt>
                <dd>{book.publisher}</dd>
              </div>
            )}
            {book.publishedYear && (
              <div>
                <dt>Published</dt>
                <dd>{book.publishedYear}</dd>
              </div>
            )}
            {book.pageCount && (
              <div>
                <dt>Pages</dt>
                <dd>{book.pageCount}</dd>
              </div>
            )}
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

          <div className="detail-actions">
            {activeRequest ? (
              <p className="form-success" role="status">
                Request status: {activeRequest.status}
              </p>
            ) : (
              <button
                className="button button-primary"
                type="button"
                onClick={handleBorrowRequest}
                disabled={submittingBorrow || availableCopies <= 0}
              >
                {submittingBorrow
                  ? 'Submitting…'
                  : availableCopies > 0
                    ? 'Request to Borrow'
                    : 'Currently unavailable'}
              </button>
            )}
            {book.digitalAvailable && book.digitalFileReference && (
              <Link
                className="button button-secondary"
                to={`/read-online/${book.id}`}
              >
                Read Online
              </Link>
            )}
            {borrowMessage && (
              <p className="form-success" role="status">{borrowMessage}</p>
            )}
            {borrowError && (
              <p className="form-error" role="alert">{borrowError}</p>
            )}
          </div>

          <section className="review-section" aria-labelledby="review-heading">
            <div className="review-summary">
              <p className="eyebrow">READER REVIEWS</p>
              <h2 id="review-heading">
                {reviewSummary.reviewCount > 0
                  ? `★ ${reviewSummary.averageRating.toFixed(1)} from ${reviewSummary.reviewCount}`
                  : 'Be the first to review'}
              </h2>
            </div>

            {window.localStorage.getItem('access_token') ? (
              <form className="review-form" onSubmit={handleReviewSubmit}>
                <label>
                  Rating
                  <select
                    value={rating}
                    onChange={(event) => setRating(Number(event.target.value))}
                  >
                    {[5, 4, 3, 2, 1].map((value) => (
                      <option value={value} key={value}>
                        {value} {value === 1 ? 'star' : 'stars'}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Written review
                  <textarea
                    value={comment}
                    onChange={(event) => setComment(event.target.value)}
                    maxLength={2000}
                    rows={4}
                    placeholder="What did you think?"
                  />
                </label>
                {reviewError && <p className="form-error" role="alert">{reviewError}</p>}
                {reviewMessage && <p className="form-success" role="status">{reviewMessage}</p>}
                <button className="button button-primary" type="submit" disabled={submittingReview}>
                  {submittingReview
                    ? 'Saving…'
                    : reviewSummary.reviews.some(
                        (review) => String(review.userId) === String(getCurrentUserId()),
                      )
                      ? 'Update review'
                      : 'Publish review'}
                </button>
              </form>
            ) : (
              <p>
                <Link className="back-link" to="/login">Sign in to review this book</Link>
              </p>
            )}

            {reviewSummary.reviews.length > 0 && (
              <div className="review-list">
                {reviewSummary.reviews.map((review) => (
                  <article className="review-item" key={review.id}>
                    <div>
                      <strong>{review.user?.name || 'Library reader'}</strong>
                      <span aria-label={`${review.rating} out of 5 stars`}>
                        {' ★'.repeat(review.rating)}
                      </span>
                    </div>
                    {review.comment && <p>{review.comment}</p>}
                  </article>
                ))}
              </div>
            )}
          </section>

          <Link className="button button-primary detail-return" to="/">
            Return to the catalog
          </Link>
        </div>
      </div>

      <BookRecommendations bookId={book.id} />
    </article>
  );
}

export default BookDetail;
