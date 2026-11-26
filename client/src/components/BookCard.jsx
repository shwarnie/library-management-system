import { Link } from 'react-router-dom';
import BookCover from './BookCover.jsx';

function BookCard({ book, onOpen }) {
  const availableCopies = Number(book.availableCopies) || 0;
  const genreName = book.genre?.name || 'Uncategorized';

  return (
    <article className="book-card">
      <button
        className="book-cover"
        type="button"
        onClick={(event) => onOpen(book, event.currentTarget)}
        aria-haspopup="dialog"
        aria-label={`Open ${book.title} by ${book.author}`}
      >
        <BookCover book={book} />
      </button>

      <div className="book-card-content">
        <span className="genre-pill">{genreName}</span>
        <h3>
          <Link to={`/books/${book.id}`}>{book.title}</Link>
        </h3>
        <p className="book-author">by {book.author}</p>

        <div className="book-card-bottom">
          <span
            className={`availability ${availableCopies > 0 ? 'is-available' : 'is-unavailable'}`}
          >
            <span className="availability-dot" aria-hidden="true" />
            {availableCopies > 0
              ? `${availableCopies} available`
              : 'All checked out'}
          </span>
          <Link className="card-link" to={`/books/${book.id}`}>
            Details <span aria-hidden="true">&rarr;</span>
          </Link>
        </div>
      </div>
    </article>
  );
}

export default BookCard;
