import { useEffect, useState } from 'react';
import { getGenres } from '../services/api.js';

function GenreFilter({ selectedGenreId, onGenreChange }) {
  const [result, setResult] = useState({ requestKey: null, genres: [], error: '' });
  const [retryCount, setRetryCount] = useState(0);
  const loading = result.requestKey !== retryCount;
  const genres = loading ? [] : result.genres;
  const error = loading ? '' : result.error;

  useEffect(() => {
    const controller = new AbortController();

    getGenres({ signal: controller.signal })
      .then((fetchedGenres) => {
        setResult({ requestKey: retryCount, genres: fetchedGenres, error: '' });
      })
      .catch((fetchError) => {
        if (fetchError.name !== 'AbortError') {
          setResult({ requestKey: retryCount, genres: [], error: fetchError.message });
        }
      });

    return () => controller.abort();
  }, [retryCount]);

  return (
    <div className="genre-filter">
      <label htmlFor="genre-filter">Genre</label>
      <select
        id="genre-filter"
        value={selectedGenreId}
        onChange={(event) => onGenreChange(event.target.value)}
      >
        <option value="">All genres</option>
        {genres.map((genre) => (
          <option value={genre.id} key={genre.id}>
            {genre.name}
          </option>
        ))}
      </select>
      {loading && <span className="filter-hint">Loading genres...</span>}
      {!loading && error && (
        <span className="filter-error" role="status">
          Genres unavailable.{' '}
          <button
            type="button"
            onClick={() => setRetryCount((count) => count + 1)}
          >
            Retry
          </button>
        </span>
      )}
    </div>
  );
}

export default GenreFilter;
