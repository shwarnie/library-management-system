import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import BookGrid from '../components/BookGrid.jsx';
import BookShelf from '../components/BookShelf.jsx';
import GenreFilter from '../components/GenreFilter.jsx';
import SearchBar from '../components/SearchBar.jsx';

function HomePage() {
  const [searchParams] = useSearchParams();
  const urlQuery = searchParams.get('q') ?? '';
  const [search, setSearch] = useState(urlQuery);
  const [syncedQuery, setSyncedQuery] = useState(urlQuery);
  const [genreId, setGenreId] = useState('');
  const navigate = useNavigate();

  // The header search navigates with ?q=; adopt it without an effect.
  if (urlQuery !== syncedQuery) {
    setSyncedQuery(urlQuery);
    setSearch(urlQuery);
  }

  function clearFilters() {
    setSearch('');
    setGenreId('');
    if (urlQuery) {
      navigate('/', { replace: true });
    }
  }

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
            <a className="button button-primary" href="#reading-room">
              Discover books
            </a>
            <a className="hero-link" href="#catalog">
              Or browse every shelf <span aria-hidden="true">&rarr;</span>
            </a>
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

      <section className="filter-panel" aria-label="Find books">
        <SearchBar
          key={urlQuery}
          initialQuery={urlQuery}
          onSearch={setSearch}
        />
        <GenreFilter
          selectedGenreId={genreId}
          onGenreChange={setGenreId}
        />
      </section>

      <div id="catalog" className="catalog-anchor">
        <BookGrid
          search={search}
          genreId={genreId}
          onClearFilters={clearFilters}
        />
      </div>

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
