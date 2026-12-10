import { useState } from 'react';
import { toneFor } from '../utils/tone.js';

function BookCover({ book, className = '' }) {
  const [failedCoverUrl, setFailedCoverUrl] = useState(null);
  const hasCover = book.coverImage && failedCoverUrl !== book.coverImage;

  return (
    <span className={`cover-face cover-tone-${toneFor(book.id)} ${className}`.trim()}>
      {hasCover ? (
        <img
          src={book.coverImage}
          alt={`Cover of ${book.title}`}
          width="300"
          height="450"
          loading="lazy"
          onError={() => setFailedCoverUrl(book.coverImage)}
        />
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
