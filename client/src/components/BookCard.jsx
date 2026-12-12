import { Link } from 'react-router-dom';
import BookCover from './BookCover.jsx';

function BookCard({ book, onOpen }) {
  const availableCopies = Number(book.availableCopies) || 0;
  const genreName = book.genre?.name || 'Uncategorized';
  const reviewRatings = Array.isArray(book.reviews) ? book.reviews : [];
  const averageRating =
    reviewRatings.length === 0
      ? 0
      : reviewRatings.reduce((total, review) => total + Number(review.rating), 0) /
        reviewRatings.length;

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
        {(book.summary || book.description) && (
          <p className="book-card-description">
            {book.summary || book.description}
          </p>
        )}
        {averageRating > 0 && (
          <p className="book-rating" aria-label={`${averageRating.toFixed(1)} out of 5 stars`}>
            <span aria-hidden="true">★ {averageRating.toFixed(1)}</span>
            <span className="book-rating-count"> ({reviewRatings.length})</span>
          </p>
        )}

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
