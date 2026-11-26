import { toneFor } from '../utils/tone.js';

function BookCover({ book, className = '' }) {
  return (
    <span className={`cover-face cover-tone-${toneFor(book.id)} ${className}`.trim()}>
      {book.coverImage ? (
        <img src={book.coverImage} alt={`Cover of ${book.title}`} loading="lazy" />
      ) : (
        <span className="cover-placeholder" aria-hidden="true">
          <span className="cover-rule" />
          <span className="cover-title">{book.title}</span>
          <span className="cover-author">{book.author}</span>
          <span className="cover-stamp">SF</span>
        </span>
      )}
    </span>
  );
}

export default BookCover;
