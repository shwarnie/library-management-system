import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { Link } from 'react-router-dom';
import BookCover from './BookCover.jsx';
import { getBookRecommendations } from '../services/api.js';

const SKELETON_COUNT = 4;
const CARD_GAP = 18;

function BookRecommendations({
  bookId,
  eyebrow = 'FROM THE SAME SHELF',
  title = 'You May Also Like',
  description,
  emptyMessage = 'No other books on this shelf just yet. Check back soon.',
}) {
  const headingId = useId();
  const trackRef = useRef(null);
  const [request, setRequest] = useState({
    requestKey: '',
    status: 'loading',
    books: [],
    error: '',
  });
  const [retryCount, setRetryCount] = useState(0);
  const requestKey = `${bookId}:${retryCount}`;
  const loading = request.requestKey !== requestKey;
  const books = loading ? [] : request.books;
  const [scrollState, setScrollState] = useState({
    canScroll: false,
    atStart: true,
    atEnd: true,
  });

  const updateScrollState = useCallback(() => {
    const track = trackRef.current;
    if (!track) {
      return;
    }

    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    const next = {
      canScroll: maxScroll > 1,
      atStart: track.scrollLeft <= 1,
      atEnd: track.scrollLeft >= maxScroll - 1,
    };

    setScrollState((current) =>
      current.canScroll === next.canScroll &&
      current.atStart === next.atStart &&
      current.atEnd === next.atEnd
        ? current
        : next,
    );
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    getBookRecommendations(bookId, { signal: controller.signal })
      .then((recommendations) => {
        setRequest({
          requestKey,
          status: 'ready',
          books: recommendations,
          error: '',
        });
      })
      .catch((error) => {
        if (error.name === 'AbortError') {
          return;
        }
        setRequest({
          requestKey,
          status: 'error',
          books: [],
          error:
            error.message ||
            'The recommendations could not be loaded right now.',
        });
      });

    return () => controller.abort();
  }, [bookId, requestKey]);

  useLayoutEffect(() => {
    updateScrollState();

    const track = trackRef.current;
    const observer =
      track && typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(updateScrollState)
        : null;
    if (track && observer) {
      observer.observe(track);
    }
    window.addEventListener('resize', updateScrollState);

    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', updateScrollState);
    };
  }, [books.length, updateScrollState]);

  function scrollTrack(direction) {
    const track = trackRef.current;
    if (!track) {
      return;
    }
    const card = track.querySelector('.recommendation-card');
    const step = card
      ? card.getBoundingClientRect().width + CARD_GAP
      : track.clientWidth * 0.8;
    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);

    // “Next” at the end loops back to the start of the carousel.
    if (direction > 0 && track.scrollLeft >= maxScroll - 1) {
      track.scrollTo({ left: 0, behavior: 'smooth' });
      return;
    }
    if (direction < 0 && track.scrollLeft <= 1) {
      return;
    }

    track.scrollBy({ left: direction * step, behavior: 'smooth' });
  }

  return (
    <section
      className="recommendations-section"
      aria-labelledby={headingId}
      aria-busy={loading}
    >
      <div className="recommendations-heading">
        <div>
          <p className="eyebrow">{eyebrow}</p>
          <h2 id={headingId}>{title}</h2>
          {description && (
            <p className="recommendations-description">{description}</p>
          )}
        </div>
      </div>

      {loading && (
        <div
          className="recommendation-skeletons"
          aria-label="Loading recommendations"
        >
          {Array.from({ length: SKELETON_COUNT }, (_, index) => (
            <div className="recommendation-skeleton" key={index} aria-hidden="true">
              <div className="skeleton recommendation-skeleton-cover" />
              <div className="skeleton recommendation-skeleton-line" />
              <div className="skeleton recommendation-skeleton-line short" />
            </div>
          ))}
        </div>
      )}

      {!loading && request.status === 'error' && (
        <div className="recommendation-state recommendation-error" role="alert">
          <p>{request.error}</p>
          <button
            className="button button-secondary"
            type="button"
            onClick={() => setRetryCount((count) => count + 1)}
          >
            Try again
          </button>
        </div>
      )}

      {!loading && request.status === 'ready' && books.length === 0 && (
        <p className="recommendation-state">{emptyMessage}</p>
      )}

      {!loading && request.status === 'ready' && books.length > 0 && (
        <div
          className={`recommendation-carousel${scrollState.canScroll ? '' : ' is-static'}`}
        >
          {scrollState.canScroll && (
            <button
              className="recommendation-arrow"
              type="button"
              onClick={() => scrollTrack(-1)}
              aria-label="Previous recommendations"
              disabled={scrollState.atStart}
            >
              <span aria-hidden="true">&#8249;</span>
            </button>
          )}

          <div
            className="recommendation-track"
            ref={trackRef}
            onScroll={updateScrollState}
          >
            {books.map((book) => (
              <Link
                className="recommendation-card"
                to={`/books/${book.id}`}
                key={book.id}
                aria-label={`View ${book.title} by ${book.author}`}
              >
                <span className="recommendation-cover">
                  <BookCover book={book} />
                </span>
                <span className="recommendation-content">
                  <span className="genre-pill">
                    {book.genre?.name || 'Uncategorized'}
                  </span>
                  <strong>{book.title}</strong>
                  <small>by {book.author}</small>
                </span>
              </Link>
            ))}
          </div>

          {scrollState.canScroll && (
            <button
              className="recommendation-arrow"
              type="button"
              onClick={() => scrollTrack(1)}
              aria-label="Next recommendations"
            >
              <span aria-hidden="true">&#8250;</span>
            </button>
          )}
        </div>
      )}
    </section>
  );
}

export default BookRecommendations;
