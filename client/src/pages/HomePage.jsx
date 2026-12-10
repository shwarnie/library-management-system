import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import BookCover from '../components/BookCover.jsx';
import BookRecommendations from '../components/BookRecommendations.jsx';
import BookShelf from '../components/BookShelf.jsx';
import { getBooks, getGenres } from '../services/api.js';
import useDocumentTitle from '../utils/useDocumentTitle.js';

function HomePage() {
  useDocumentTitle('A Little Reading Room');
  const [featured, setFeatured] = useState([]);
  const [genres, setGenres] = useState([]);

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      getBooks({}, { signal: controller.signal }),
      getGenres({ signal: controller.signal }),
    ])
      .then(([books, fetchedGenres]) => {
        setFeatured(books.slice(0, 4));
        setGenres(fetchedGenres);
      })
      .catch((error) => {
        if (error.name !== 'AbortError') {
          setFeatured([]);
          setGenres([]);
        }
      });
    return () => controller.abort();
  }, []);

  return (
    <div className="home-page">
      <section className="reading-hero" aria-labelledby="hero-heading">
        <span className="hero-glow" aria-hidden="true" />
        <span className="hero-rays" aria-hidden="true" />

        <div className="hero-copy">
          <p className="eyebrow">SHANI FINDS · A COSY LITTLE LIBRARY</p>
          <p className="hero-script" aria-hidden="true">
            The Reading Hour
          </p>
          <h1 id="hero-heading">Find your next favourite read.</h1>
          <p className="hero-description">
            Explore stories, discover new books and build your own little reading
            collection.
          </p>
          <div className="hero-actions">
            <Link className="button button-primary" to="/discover">
              Discover books
            </Link>
            <Link className="hero-link" to="/discover">
              Browse every shelf <span aria-hidden="true">&rarr;</span>
            </Link>
          </div>
        </div>

        <div className="hero-still" aria-hidden="true">
          <span className="still-light" />
          <span className="still-book still-book-one" />
          <span className="still-book still-book-two" />
          <span className="still-book still-book-three" />
          <span className="still-ledge" />
        </div>
      </section>

      <BookShelf />

      {featured.length > 0 && (
        <section className="featured-section" aria-labelledby="featured-heading">
          <div>
            <p className="eyebrow">FEATURED THIS WEEK</p>
            <h2 id="featured-heading">A few stories worth opening.</h2>
          </div>
          <div className="featured-grid">
            {featured.map((book) => (
              <Link className="featured-card" to={`/books/${book.id}`} key={book.id}>
                <BookCover book={book} />
                <span>
                  <strong>{book.title}</strong>
                  <small>{book.author}</small>
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {featured.length > 0 && (
        <BookRecommendations
          bookId={featured[0].id}
          eyebrow="CHOSEN FOR YOU"
          title="Recommended for You"
          description={
            featured[0].genre?.name
              ? `More stories from the ${featured[0].genre.name} shelf.`
              : 'More stories from our shelves.'
          }
          emptyMessage="The shelves are still filling up — check back for more stories soon."
        />
      )}

      {genres.length > 0 && (
        <section className="category-section" aria-labelledby="category-heading">
          <p className="eyebrow">POPULAR CATEGORIES</p>
          <h2 id="category-heading">Follow a shelf that speaks to you.</h2>
          <div className="category-grid">
            {genres.map((genre) => (
              <Link className="category-card" to={`/discover?genre=${genre.id}`} key={genre.id}>
                {genre.name}
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="about-section" id="about" aria-labelledby="about-heading">
        <div>
          <p className="eyebrow">ABOUT SHANI FINDS</p>
          <h2 id="about-heading">A quiet corner of the internet for readers.</h2>
        </div>
        <div className="about-copy">
          <p>
            Shani finds is a small book-discovery space built around one idea: a
            good book should be easy to stumble across and a pleasure to open.
            Wander the shelf, lift a cover down, and take a look inside before
            you decide.
          </p>
          <p>
            Every book you pull from the shelf lands in your own collection, so
            you can gather a shortlist of stories and come back to them whenever
            you like.
          </p>
          <p className="about-note">Pull up a chair. Stay for a chapter or two.</p>
        </div>
      </section>
    </div>
  );
}

export default HomePage;
