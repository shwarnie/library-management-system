import { useState } from 'react';
import { Link, NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import BrandLogo from './components/BrandLogo.jsx';
import BookDetail from './pages/BookDetail.jsx';
import HomePage from './pages/HomePage.jsx';
import './App.css';

function NotFound() {
  return (
    <section className="state-panel not-found">
      <p className="eyebrow">404 - PAGE NOT FOUND</p>
      <h1>We could not find that page.</h1>
      <p>Try returning to the catalog and finding a book from there.</p>
      <Link className="button button-primary" to="/">
        Back to the catalog
      </Link>
    </section>
  );
}

function scrollToId(id) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function SiteHeader() {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  function jumpTo(id) {
    if (location.pathname !== '/') {
      navigate('/');
      window.setTimeout(() => scrollToId(id), 90);
      return;
    }
    scrollToId(id);
  }

  function handleSearch(event) {
    event.preventDefault();
    const term = query.trim();
    navigate(term ? `/?q=${encodeURIComponent(term)}` : '/');
    window.setTimeout(() => scrollToId('catalog'), 90);
  }

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link className="brand" to="/" aria-label="Shani finds home">
          <BrandLogo />
        </Link>

        <nav className="site-nav" aria-label="Main navigation">
          <NavLink to="/" end>
            Home
          </NavLink>
          <a
            href="#catalog"
            onClick={(event) => {
              event.preventDefault();
              jumpTo('catalog');
            }}
          >
            Discover books
          </a>
          <a
            href="#collection"
            onClick={(event) => {
              event.preventDefault();
              jumpTo('collection');
            }}
          >
            My collection
          </a>
          <a
            href="#about"
            onClick={(event) => {
              event.preventDefault();
              jumpTo('about');
            }}
          >
            About
          </a>
          <form className="nav-search" role="search" onSubmit={handleSearch}>
            <label className="sr-only" htmlFor="nav-search-input">
              Search books by title or author
            </label>
            <input
              id="nav-search-input"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search books"
              autoComplete="off"
            />
            <button className="nav-search-go" type="submit" aria-label="Search books">
              <span className="nav-search-icon" aria-hidden="true" />
            </button>
          </form>
        </nav>
      </div>
    </header>
  );
}

function App() {
  return (
    <div className="app-shell">
      <SiteHeader />

      <main className="main-content">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/books/:id" element={<BookDetail />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      <footer className="site-footer">
        <span>Shani finds</span>
        <span>Find a story worth taking home.</span>
      </footer>
    </div>
  );
}

export default App;
