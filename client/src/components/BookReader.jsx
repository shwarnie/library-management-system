import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import BookCover from './BookCover.jsx';

function BookReader({ book, onClose }) {
  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  const titleId = `reader-title-${book.id}`;
  const availableCopies = Number(book.availableCopies) || 0;
  const genreName = book.genre?.name || 'Uncategorized';

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose();
        return;
      }

      if (event.key !== 'Tab' || !dialogRef.current) {
        return;
      }

      const focusable = dialogRef.current.querySelectorAll(
        'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])',
      );
      if (focusable.length === 0) {
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  return createPortal(
    <div
      className="reader-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className="reader"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        ref={dialogRef}
      >
        <button className="reader-close" type="button" onClick={onClose} ref={closeRef}>
          <span aria-hidden="true">&times;</span> Close book
        </button>

        <div className="reader-scene">
          <div className="open-book">
            <div className="page page-left">
              <p className="page-kicker">Shani finds · on the shelf</p>
              <BookCover book={book} className="reader-mini-cover" />
              <span className="genre-pill reader-genre">{genreName}</span>
              <h2 id={titleId}>{book.title}</h2>
              <p className="reader-author">by {book.author}</p>

              <dl className="reader-facts">
                <div>
                  <dt>Copies in</dt>
                  <dd>{availableCopies > 0 ? `${availableCopies} available` : 'All checked out'}</dd>
                </div>
                {book.isbn && (
                  <div>
                    <dt>ISBN</dt>
                    <dd>{book.isbn}</dd>
                  </div>
                )}
              </dl>
            </div>

            <div className="page page-right">
              <p className="page-kicker">About this book</p>
              <p className="reader-description">
                {book.description || 'No description is available for this title yet.'}
              </p>

              <p className={`reader-availability ${availableCopies > 0 ? 'is-available' : 'is-unavailable'}`}>
                <span className="availability-dot" aria-hidden="true" />
                {availableCopies > 0
                  ? 'Ready to borrow from the shelf'
                  : 'Currently checked out — worth the wait'}
              </p>

              <Link className="button button-primary reader-link" to={`/books/${book.id}`}>
                Open the full shelf page
              </Link>

              <p className="reader-footnote">Shani finds · a little reading room</p>
            </div>

            <div className="book-front" aria-hidden="true">
              <div className="book-front-face">
                <BookCover book={book} className="book-front-cover" />
                <span className="book-front-shade" />
              </div>
            </div>

            <span className="page-leaf page-leaf-one" aria-hidden="true" />
            <span className="page-leaf page-leaf-two" aria-hidden="true" />
          </div>
        </div>

        <p className="reader-hint">Tap outside the book or press Esc to close</p>
      </div>
    </div>,
    document.body,
  );
}

export default BookReader;
