import { useEffect, useState } from 'react';

function SearchBar({ initialQuery = '', onSearch }) {
  const [query, setQuery] = useState(initialQuery);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      onSearch(query.trim());
    }, 500);

    return () => window.clearTimeout(timeoutId);
  }, [query, onSearch]);

  return (
    <label className="search-control" htmlFor="book-search">
      <span className="search-icon" aria-hidden="true" />
      <span className="sr-only">Search by title or author</span>
      <input
        id="book-search"
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search titles or authors..."
        autoComplete="off"
      />
      {query && (
        <button
          className="clear-search"
          type="button"
          onClick={() => setQuery('')}
          aria-label="Clear search"
        >
          &times;
        </button>
      )}
    </label>
  );
}

export default SearchBar;
