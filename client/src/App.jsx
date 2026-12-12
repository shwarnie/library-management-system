import { Link, Route, Routes } from 'react-router-dom';
import BrandLogo from './components/BrandLogo.jsx';
import Navbar from './components/Navbar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import { ReadingListProvider } from './context/ReadingListContext.jsx';
import BookDetail from './pages/BookDetail.jsx';
import BorrowRequestPage from './pages/BorrowRequestPage.jsx';
import ContactPage from './pages/ContactPage.jsx';
import ReadOnlinePage from './pages/ReadOnlinePage.jsx';
import DiscoverBooksPage from './pages/DiscoverBooksPage.jsx';
import ForgotPasswordPage from './pages/ForgotPasswordPage.jsx';
import AdminPage from './pages/AdminPage.jsx';
import HomePage from './pages/HomePage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import ResetPasswordPage from './pages/ResetPasswordPage.jsx';
import SpaceBookingPage from './pages/SpaceBookingPage.jsx';
import useDocumentTitle from './utils/useDocumentTitle.js';
import './App.css';

function NotFound() {
  useDocumentTitle('Page not found');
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

function LibrarianConsole() {
  return (
    <ProtectedRoute roles={['LIBRARIAN']} loginPath="/admin/login">
      <AdminPage />
    </ProtectedRoute>
  );
}

function App() {
  return (
    <ReadingListProvider>
      <div className="app-shell">
        <a className="skip-link" href="#main-content">
          Skip to main content
        </a>
        <Navbar />

        <main className="main-content" id="main-content" tabIndex={-1}>
          <Routes>
            <Route path="/" element={<HomePage />} />
                        <Route path="/discover" element={<DiscoverBooksPage />} />
            <Route path="/books/:id" element={<BookDetail />} />
            <Route path="/read-online" element={<ReadOnlinePage />} />
            <Route path="/read-online/:id" element={<ReadOnlinePage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <ProfilePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/my-profile"
              element={
                <ProtectedRoute>
                  <ProfilePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/account"
              element={
                <ProtectedRoute>
                  <ProfilePage />
                </ProtectedRoute>
              }
            />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route
              path="/admin/login"
              element={<LoginPage adminOnly />}
            />
            <Route
              path="/admin"
              element={<LibrarianConsole />}
            />
            <Route
              path="/admin/login/dashboard"
              element={<LibrarianConsole />}
            />
            <Route
              path="/space-booking"
              element={
                <ProtectedRoute>
                  <SpaceBookingPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/borrow-request"
              element={
                <ProtectedRoute>
                  <BorrowRequestPage />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>

        <footer className="site-footer">
          <div className="site-footer-inner">
            <section className="site-footer-column">
              <div className="site-footer-intro">
                <Link
                  className="site-footer-brand"
                  to="/"
                  aria-label="Shani finds home"
                >
                  <BrandLogo />
                </Link>
                <p>Find a story worth taking home.</p>
              </div>
              <section aria-labelledby="footer-visit-heading">
                <h2 id="footer-visit-heading">Visit</h2>
                <p>Location details coming soon.</p>
                <p>Opening hours coming soon.</p>
                {/* TODO: Add verified library location and opening hours when provided. */}
              </section>
            </section>

            <section
              className="site-footer-column"
              aria-labelledby="footer-contact-heading"
            >
              <h2 id="footer-contact-heading">Contact</h2>
              <p>Contact details coming soon.</p>
              {/* TODO: Add supplied email and/or WhatsApp contact links. */}
            </section>

            <nav className="site-footer-column" aria-label="Explore">
              <h2>Explore</h2>
              <ul>
                <li><Link to="/">Home</Link></li>
                <li><Link to="/discover">Discover books</Link></li>
                <li><Link to="/space-booking">Book a space</Link></li>
                <li><Link to="/contact">Contact us</Link></li>
                <li><Link to="/login">Sign in</Link></li>
                <li><Link to="/privacy-policy">Privacy policy</Link></li>
              </ul>
            </nav>
          </div>
          <div className="site-footer-bottom">
            <p>One step at a time 2026</p>
            <a
              href="https://sharniceotieno.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
            >
              My portfolio
            </a>
          </div>
        </footer>
      </div>
    </ReadingListProvider>
  );
}

export default App;
