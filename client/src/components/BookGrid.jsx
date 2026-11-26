import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getBooks } from '../services/api.js';
import BookCard from './BookCard.jsx';
import BookReader from './BookReader.jsx';

const SORT_OPTIONS = [
  { value: 'title-asc', label: 'Title: A to Z' },
  { value: 'title-desc', label: 'Title: Z to A' },
  { value: 'author-asc', label: 'Author: A to Z' },
  { value: 'author-desc', label: 'Author: Z to A' },
];

function BookSkeleton() {
  return (
    <div className="book-grid skeleton-grid" aria-label="Loading books" aria-busy="true">
      {Array.from({ length: 8 }, (_, index) => (
        <div className="book-card skeleton-card" key={index}>
          <div className="skeleton skeleton-cover" />
          <div className="skeleton-card-content">
            <div className="skeleton skeleton-pill" />
            <div className="skeleton skeleton-title" />
            <div className="skeleton skeleton-author" />
            <div className="skeleton skeleton-footer" />
          </div>
        </div>
      ))}
    </div>
  );
}

function BookGrid({ search, genreId, onClearFilters }) {
  const [result, setResult] = useState({
    requestKey: '',
    books: [],
    error: '',
  });
  const [sort, setSort] = useState('title-asc');
  const [retryCount, setRetryCount] = useState(0);
  const [openBook, setOpenBook] = useState(null);
  const triggerRef = useRef(null);
  const requestKey = JSON.stringify([search, genreId, retryCount]);
  const loading = result.requestKey !== requestKey;
  const books = result.books;
  const error = loading ? '' : result.error;

  useEffect(() => {
    const controller = new AbortController();

    getBooks({ search, genreId }, { signal: controller.signal })
      .then((fetchedBooks) => {
        setResult({ requestKey, books: fetchedBooks, error: '' });
      })
      .catch((fetchError) => {
        if (fetchError.name !== 'AbortError') {
          setResult({ requestKey, books: [], error: fetchError.message });
        }
      });

    return () => controller.abort();
  }, [search, genreId, retryCount, requestKey]);

  const closeReader = useCallback(() => {
    setOpenBook(null);
    window.requestAnimationFrame(() => triggerRef.current?.focus());
  }, []);

  function openReader(book, trigger) {
    triggerRef.current = trigger;
    setOpenBook(book);
  }

  const sortedBooks = useMemo(() => {
    const [field, direction] = sort.split('-');
    const multiplier = direction === 'desc' ? -1 : 1;
    return [...books].sort((first, second) =>
      first[field].localeCompare(second[field], undefined, {
        sensitivity: 'base',
      }) * multiplier,
    );
  }, [books, sort]);

  return (
    <section className="catalog-section" aria-labelledby="catalog-heading">
      <div className="catalog-heading-row">
        <div>
          <p className="eyebrow">THE SHELVES</p>
          <h2 id="catalog-heading">Find your next favorite</h2>
        </div>
        {!loading && !error && (
          <p className="result-count">
            {sortedBooks.length} {sortedBooks.length === 1 ? 'book' : 'books'}
          </p>
        )}
      </div>

      <div className="catalog-toolbar">
        <p className="catalog-hint">Tap a cover to open it, or follow the title for details.</p>
        <label className="sort-control" htmlFor="book-sort">
          <span>Sort by</span>
          <select
            id="book-sort"
            value={sort}
            onChange={(event) => setSort(event.target.value)}
          >
            {SORT_OPTIONS.map((option) => (
              <option value={option.value} key={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {loading && <BookSkeleton />}

      {!loading && error && (
        <div className="state-panel error-panel" role="alert">
          <span className="state-icon" aria-hidden="true">
            !
          </span>
          <h3>We could not load the catalog</h3>
          <p>{error}</p>
          <button
            className="button button-primary"
            type="button"
            onClick={() => setRetryCount((count) => count + 1)}
          >
            Try again
          </button>
        </div>
      )}

      {!loading && !error && sortedBooks.length === 0 && (
        <div className="state-panel empty-panel">
          <span className="state-icon" aria-hidden="true">
            ?
          </span>
          <h3>No books found</h3>
          <p>Try another search or choose a different genre.</p>
          <button className="button button-secondary" type="button" onClick={onClearFilters}>
            Clear filters
          </button>
        </div>
      )}

      {!loading && !error && sortedBooks.length > 0 && (
        <div className="book-grid">
          {sortedBooks.map((book) => (
            <BookCard book={book} key={book.id} onOpen={openReader} />
          ))}
        </div>
      )}

      {openBook && <BookReader book={openBook} onClose={closeReader} />}
    </section>
  );
}

export default BookGrid;
