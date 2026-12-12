import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';
import { logout } from '../services/api.js';
import { getAuthSession } from '../services/authSession.js';
import BrandLogo from './BrandLogo.jsx';

function scrollToId(id) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function Navbar() {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const [openMenuLocationKey, setOpenMenuLocationKey] = useState(null);
  const isMenuOpen = openMenuLocationKey === location.key;
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const moreMenuRef = useRef(null);
  const menuButtonRef = useRef(null);
  const { books } = useReadingList();
  const authSession = getAuthSession();
  const previousBookCountRef = useRef(books.length);
  const [isReadingCountHighlighted, setReadingCountHighlighted] = useState(false);

  useEffect(() => {
    const previousBookCount = previousBookCountRef.current;
    previousBookCountRef.current = books.length;

    if (books.length <= previousBookCount) {
      if (books.length < previousBookCount) {
        setReadingCountHighlighted(false);
      }
      return undefined;
    }

    setReadingCountHighlighted(true);
    const timeoutId = window.setTimeout(
      () => setReadingCountHighlighted(false),
      900,
    );
    return () => window.clearTimeout(timeoutId);
  }, [books.length]);

  useEffect(() => {
    if (!isMenuOpen) {
      return undefined;
    }

    function handleMenuKeyDown(event) {
      if (event.key === 'Escape') {
        setOpenMenuLocationKey(null);
        menuButtonRef.current?.focus();
      }
    }

    document.addEventListener('keydown', handleMenuKeyDown);
    return () => document.removeEventListener('keydown', handleMenuKeyDown);
  }, [isMenuOpen]);

  useEffect(() => {
    if (!isMoreOpen) {
      return undefined;
    }

    function handleMoreKeyDown(event) {
      if (event.key === 'Escape') {
        setIsMoreOpen(false);
      }
    }

    function handleMorePointerDown(event) {
      if (!moreMenuRef.current?.contains(event.target)) {
        setIsMoreOpen(false);
      }
    }

    document.addEventListener('keydown', handleMoreKeyDown);
    document.addEventListener('mousedown', handleMorePointerDown);
    return () => {
      document.removeEventListener('keydown', handleMoreKeyDown);
      document.removeEventListener('mousedown', handleMorePointerDown);
    };
  }, [isMoreOpen]);

  function closeMenu() {
    setOpenMenuLocationKey(null);
  }

  function handleLogout() {
    // Revokes the refresh token server-side; the local session is cleared even
    // if the request fails.
    void logout().catch(() => {});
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
    closeMenu();
    window.setTimeout(() => scrollToId('catalog'), 90);
  }

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link className="brand" to="/" aria-label="Shani finds home">
          <BrandLogo />
        </Link>

        <button
          ref={menuButtonRef}
          className="nav-menu-toggle"
          type="button"
          aria-label="Menu"
          aria-expanded={isMenuOpen}
          aria-controls="site-nav-menu"
          onClick={() =>
            setOpenMenuLocationKey(isMenuOpen ? null : location.key)
          }
        >
          <span className="nav-menu-icon" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          <span>Menu</span>
        </button>

        <nav
          id="site-nav-menu"
          className={`site-nav${isMenuOpen ? ' is-open' : ''}`}
          aria-label="Main navigation"
        >
          <NavLink to="/" end onClick={closeMenu}>
            Home
          </NavLink>
          <NavLink to="/discover" onClick={closeMenu}>
            Browse Books
          </NavLink>
          <NavLink to="/read-online" onClick={closeMenu}>
            Read Online
          </NavLink>
          <a
            className="nav-discover-books"
            href="#catalog"
            onClick={(event) => {
              event.preventDefault();
              closeMenu();
              navigate('/discover');
            }}
          >
            Discover books
          </a>
          <a
            href="#collection"
            onClick={(event) => {
              event.preventDefault();
              closeMenu();
              jumpTo('collection');
            }}
          >
            My Reading List{' '}
            <span
              className={`nav-reading-count${isReadingCountHighlighted ? ' is-highlighted' : ''}`}
            >
              ({books.length})
            </span>
          </a>
          <div className="nav-more" ref={moreMenuRef}>
            <button
              type="button"
              className="nav-more-toggle"
              aria-haspopup="menu"
              aria-expanded={isMoreOpen}
              onClick={() => setIsMoreOpen((open) => !open)}
            >
              More
            </button>
            {isMoreOpen && (
              <div className="nav-more-menu" role="menu">
                <NavLink to="/profile" onClick={() => { closeMenu(); setIsMoreOpen(false); }}>
                  Profile
                </NavLink>
                <NavLink to="/contact" onClick={() => { closeMenu(); setIsMoreOpen(false); }}>
                  Contact Us
                </NavLink>
                <NavLink to="/space-booking" onClick={() => { closeMenu(); setIsMoreOpen(false); }}>
                  Book a space
                </NavLink>
                <NavLink to="/dashboard" onClick={() => { closeMenu(); setIsMoreOpen(false); }}>
                  My Dashboard
                </NavLink>
                <NavLink to="/my-bookings" onClick={() => { closeMenu(); setIsMoreOpen(false); }}>
                  My Space Bookings
                </NavLink>
                <NavLink to="/my-borrowed" onClick={() => { closeMenu(); setIsMoreOpen(false); }}>
                  My Borrowed Books
                </NavLink>
                <NavLink to="/my-fines" onClick={() => { closeMenu(); setIsMoreOpen(false); }}>
                  My Fines
                </NavLink>
                <NavLink to="/borrow-request" onClick={() => { closeMenu(); setIsMoreOpen(false); }}>
                  My Borrow Requests
                </NavLink>
                <NavLink to="/notifications" onClick={() => { closeMenu(); setIsMoreOpen(false); }}>
                  Notifications
                </NavLink>
                <NavLink to="/admin" onClick={() => { closeMenu(); setIsMoreOpen(false); }}>
                  Admin
                </NavLink>
                <a
                  href="#about"
                  onClick={(event) => {
                    event.preventDefault();
                    closeMenu();
                    setIsMoreOpen(false);
                    jumpTo('about');
                  }}
                >
                  About
                </a>
              </div>
            )}
          </div>

          {authSession ? (
            <NavLink
              to="/"
              onClick={() => {
                handleLogout();
                closeMenu();
              }}
            >
              Sign out
            </NavLink>
          ) : (
            <NavLink to="/login" onClick={closeMenu}>Sign in</NavLink>
          )}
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
