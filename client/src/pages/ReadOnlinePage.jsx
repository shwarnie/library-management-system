import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import BookCover from '../components/BookCover.jsx';
import { getBook, getBooks } from '../services/api.js';
import useDocumentTitle from '../utils/useDocumentTitle.js';

function ReadOnlineList() {
  useDocumentTitle('Read online');
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    getBooks({ digital: true }, { signal: controller.signal })
      .then(setBooks)
      .catch((fetchError) => {
        if (fetchError.name !== 'AbortError') {
          setError(fetchError.message);
        }
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, []);

  return (
    <div className="discover-page">
      <section className="catalog-hero" aria-labelledby="read-online-heading">
        <p className="eyebrow">DIGITAL LIBRARY</p>
        <h1 id="read-online-heading">Read Online</h1>
        <p>
          Read authorized digital editions directly in your browser. Physical
          borrowing is not required for these titles.
        </p>
      </section>

      {loading && <p>Loading digital books…</p>}
      {error && <p className="form-error" role="alert">{error}</p>}

      {!loading && !error && books.length === 0 && (
        <section className="state-panel empty-panel">
          <h3>No digital books available</h3>
          <p>
            Only public-domain, openly licensed or properly authorized digital
            editions are offered here.
          </p>
        </section>
      )}

      {!loading && !error && books.length > 0 && (
        <div className="book-grid">
          {books.map((book) => (
            <article className="book-card" key={book.id}>
              <Link to={`/read-online/${book.id}`} className="book-cover">
                <BookCover book={book} />
              </Link>
              <div className="book-card-content">
                <span className="genre-pill">
                  {book.genre?.name || 'Uncategorized'}
                </span>
                <h3>
                  <Link to={`/read-online/${book.id}`}>{book.title}</Link>
                </h3>
                <p className="book-author">by {book.author}</p>
                {(book.summary || book.description) && (
                  <p className="book-card-description">
                    {book.summary || book.description}
                  </p>
                )}
                <div className="book-card-bottom">
                  <span className="availability is-available">
                    {book.digitalFormat || 'Digital'}
                  </span>
                  <Link className="card-link" to={`/read-online/${book.id}`}>
                    Read <span aria-hidden="true">&rarr;</span>
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

function ReadOnlineReader() {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useDocumentTitle(book?.title ? `Read ${book.title}` : 'Read online');

  useEffect(() => {
    const controller = new AbortController();
    getBook(id, { signal: controller.signal })
      .then(setBook)
      .catch((fetchError) => {
        if (fetchError.name !== 'AbortError') {
          setError(fetchError.message);
        }
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, [id]);

  if (loading) {
    return <p>Loading reader…</p>;
  }

  if (error) {
    return <p className="form-error" role="alert">{error}</p>;
  }

  if (!book || !book.digitalAvailable || !book.digitalFileReference) {
    return (
      <section className="state-panel empty-panel">
        <h3>Not available to read online</h3>
        <p>
          This title does not have an authorized digital edition. Try requesting
          to borrow a physical copy instead.
        </p>
        <Link className="button button-secondary" to="/read-online">
          Back to digital library
        </Link>
      </section>
    );
  }

  const isPdf = (book.digitalFormat || '').toLowerCase() === 'pdf';

  return (
    <div className="discover-page">
      <section className="catalog-hero" aria-labelledby="reader-heading">
        <p className="eyebrow">DIGITAL READER</p>
        <h1 id="reader-heading">{book.title}</h1>
        <p>by {book.author}</p>
      </section>

      <div className="reader-frame-wrap">
        {isPdf ? (
          <iframe
            title={`Reader for ${book.title}`}
            src={book.digitalFileReference}
            className="reader-frame"
          />
        ) : (
          <p>
            This format ({book.digitalFormat}) can be opened here:{' '}
            <a href={book.digitalFileReference} target="_blank" rel="noopener noreferrer">
              Open digital edition
            </a>
          </p>
        )}
      </div>

      <p>
        <Link className="back-link" to="/read-online">
          &larr; Back to digital library
        </Link>
      </p>
    </div>
  );
}

export default function ReadOnlinePage() {
  const { id } = useParams();
  return id ? <ReadOnlineReader /> : <ReadOnlineList />;
}
