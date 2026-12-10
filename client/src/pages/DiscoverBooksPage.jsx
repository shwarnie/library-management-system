import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import BookGrid from '../components/BookGrid.jsx';
import GenreFilter from '../components/GenreFilter.jsx';
import SearchBar from '../components/SearchBar.jsx';
import useDocumentTitle from '../utils/useDocumentTitle.js';

function DiscoverBooksPage() {
  useDocumentTitle('Discover books');
  const [searchParams] = useSearchParams();
  const urlQuery = searchParams.get('q') ?? '';
  const urlGenreId = searchParams.get('genre') ?? '';
  const [search, setSearch] = useState(urlQuery);
  const [genreId, setGenreId] = useState(urlGenreId);

  return (
    <div className="discover-page">
      <section className="catalog-hero" aria-labelledby="discover-heading">
        <p className="eyebrow">THE COMPLETE COLLECTION</p>
        <h1 id="discover-heading">Discover books</h1>
        <p>Search every title, browse by genre, and find your next favourite read.</p>
      </section>

      <section className="filter-panel" aria-label="Find books">
        <SearchBar
          key={urlQuery}
          initialQuery={urlQuery}
          onSearch={setSearch}
        />
        <GenreFilter selectedGenreId={genreId} onGenreChange={setGenreId} />
      </section>

      <div id="catalog" className="catalog-anchor">
        <BookGrid
          search={search}
          genreId={genreId}
          onClearFilters={() => {
            setSearch('');
            setGenreId('');
          }}
        />
      </div>
    </div>
  );
}

export default DiscoverBooksPage;
