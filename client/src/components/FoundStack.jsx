import { Link } from 'react-router-dom';
import { toneFor } from '../utils/tone.js';

const SPINE_TONES = ['#a8632f', '#5d6a45', '#9b4b3c', '#7b5539'];

function FoundStack({
  books,
  removingId,
  stackRef,
  onRead,
  onRemove,
  onClear,
}) {
  const count = books.length;

  return (
    <div className="found-panel" id="collection">
      <div className="found-heading">
        <p className="found-count" role="status" aria-live="polite" aria-atomic="true">
          <strong>{count}</strong> {count === 1 ? 'Book' : 'Books'} Found
        </p>
        {count > 0 && (
          <button className="found-clear" type="button" onClick={onClear}>
            Clear stack
          </button>
        )}
      </div>

      {count === 0 ? (
        <div className="found-stack found-stack-empty" ref={stackRef}>
          <span>Your stack is empty. Pick a book and Shani will pull it down.</span>
        </div>
      ) : (
        <ol className="found-stack" ref={stackRef} aria-label="Books in your stack">
          {books.map((book) => (
            <li
              className={`found-book ${removingId === book.id ? 'is-leaving' : ''}`}
              key={book.id}
            >
              <button
                className="found-book-open"
                type="button"
                onClick={(event) => onRead(book, event)}
                aria-label={`Read ${book.title} by ${book.author}`}
              >
                <span
                  className="found-book-spine"
                  style={{ background: SPINE_TONES[toneFor(book.id) - 1] }}
                >
                  <span className="found-book-title">{book.title}</span>
                </span>
              </button>
              <button
                className="found-book-remove"
                type="button"
                onClick={() => onRemove(book)}
                aria-label={`Remove ${book.title} from the stack`}
              >
                &times;
              </button>
            </li>
          ))}
        </ol>
      )}

      {count > 0 && (
        <>
          <p className="found-hint">Tap a spine to open the book.</p>
          <Link className="button button-primary found-request-link" to="/borrow-request">
            Request these books
          </Link>
        </>
      )}
    </div>
  );
}

export default FoundStack;
