import { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';
import { clearAuthSession, getAuthSession } from '../services/authSession.js';
import BrandLogo from './BrandLogo.jsx';

function scrollToId(id) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function Navbar() {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const { books } = useReadingList();
  const authSession = getAuthSession();

  function handleLogout() {
    clearAuthSession();
  }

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
    navigate(term ? `/discover?q=${encodeURIComponent(term)}` : '/discover');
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
              navigate('/discover');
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
            My collection <span className="nav-reading-count">({books.length})</span>
          </a>
          <NavLink to="/space-booking">Book a space</NavLink>
          <NavLink to="/admin">Admin</NavLink>
          {authSession ? (
            <NavLink to="/" onClick={handleLogout}>Sign out</NavLink>
          ) : (
            <NavLink to="/login">Sign in</NavLink>
          )}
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

export default Navbar;
