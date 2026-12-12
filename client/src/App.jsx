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
import AdminSpacesPage from './pages/AdminSpacesPage.jsx';
import AdminFinesPage from './pages/AdminFinesPage.jsx';
import HomePage from './pages/HomePage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import ResetPasswordPage from './pages/ResetPasswordPage.jsx';
import SpaceBookingPage from './pages/SpaceBookingPage.jsx';
import MyBookingsPage from './pages/MyBookingsPage.jsx';
import PatronDashboard from './pages/PatronDashboard.jsx';
import MyBorrowedBooks from './pages/MyBorrowedBooks.jsx';
import MyFines from './pages/MyFines.jsx';
import NotificationsPage from './pages/NotificationsPage.jsx';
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
              path="/admin/spaces"
              element={
                <ProtectedRoute roles={['LIBRARIAN']} loginPath="/admin/login">
                  <AdminSpacesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/fines"
              element={
                <ProtectedRoute roles={['LIBRARIAN']} loginPath="/admin/login">
                  <AdminFinesPage />
                </ProtectedRoute>
              }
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
              path="/my-bookings"
              element={
                <ProtectedRoute>
                  <MyBookingsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <PatronDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/my-borrowed"
              element={
                <ProtectedRoute>
                  <MyBorrowedBooks />
                </ProtectedRoute>
              }
            />
            <Route
              path="/my-fines"
              element={
                <ProtectedRoute>
                  <MyFines />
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
            <Route
              path="/notifications"
              element={
                <ProtectedRoute>
                  <NotificationsPage />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>

        <footer className="site-footer">
          <div className="site-footer-inner">
            <section className="site-footer-column site-footer-brand-col">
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
              <div className="site-footer-divider" aria-hidden="true">
                <span />
              </div>
              <section aria-labelledby="footer-visit-heading">
                <h2 id="footer-visit-heading">
                  <span className="site-footer-icon" aria-hidden="true">📍</span>
                  Visit
                </h2>
                <p>Location details coming soon.</p>
              </section>
              <section aria-labelledby="footer-hours-heading">
                <h2 id="footer-hours-heading">
                  <span className="site-footer-icon" aria-hidden="true">⏰</span>
                  Opening hours
                </h2>
                <p>Coming soon.</p>
              </section>
            </section>

            <section
              className="site-footer-column"
              aria-labelledby="footer-contact-heading"
            >
              <h2 id="footer-contact-heading">
                <span className="site-footer-icon" aria-hidden="true">✉</span>
                Contact
              </h2>
              <p>Contact details coming soon.</p>
              <div className="site-footer-actions">
                <button type="button" className="site-footer-pill">
                  <span aria-hidden="true">✉</span> Email Us
                </button>
                <button type="button" className="site-footer-pill">
                  <span aria-hidden="true">📞</span> Call Us
                </button>
                <button type="button" className="site-footer-pill">
                  <span aria-hidden="true">💬</span> Live Chat
                </button>
              </div>
            </section>

            <nav className="site-footer-column" aria-label="Explore">
              <h2>
                <span className="site-footer-icon" aria-hidden="true">🧭</span>
                Explore
              </h2>
              <ul>
                <li>
                  <Link to="/">Home</Link>
                  <span aria-hidden="true">›</span>
                </li>
                <li>
                  <Link to="/discover">Discover Books</Link>
                  <span aria-hidden="true">›</span>
                </li>
                <li>
                  <Link to="/space-booking">Book a Space</Link>
                  <span aria-hidden="true">›</span>
                </li>
                <li>
                  <Link to="/contact">Contact Us</Link>
                  <span aria-hidden="true">›</span>
                </li>
                <li>
                  <Link to="/login">Sign In</Link>
                  <span aria-hidden="true">›</span>
                </li>
                <li>
                  <Link to="/privacy-policy">Privacy Policy</Link>
                  <span aria-hidden="true">›</span>
                </li>
              </ul>
            </nav>

            <section className="site-footer-column" aria-labelledby="footer-loop-heading">
              <h2 id="footer-loop-heading">
                <span className="site-footer-icon" aria-hidden="true">🔔</span>
                Stay in the Loop
              </h2>
              <p>Get updates on new books, events and more.</p>
              <form
                className="site-footer-newsletter"
                onSubmit={(event) => event.preventDefault()}
              >
                <label className="sr-only" htmlFor="footer-newsletter-email">
                  Your email address
                </label>
                <input
                  id="footer-newsletter-email"
                  type="email"
                  placeholder="Your email address"
                />
                <button type="submit" className="site-footer-subscribe">
                  Subscribe →
                </button>
              </form>
            </section>
          </div>
          <div className="site-footer-bottom">
            <p>© 2026 Shani Finds. All rights reserved.</p>
            <p className="site-footer-motto">Read · Learn · Grow</p>
            <div className="site-footer-social" aria-label="Social links">
              <a href="#" aria-label="GitHub">GH</a>
              <a href="#" aria-label="LinkedIn">in</a>
              <a href="#" aria-label="YouTube">▶</a>
            </div>
          </div>
        </footer>
      </div>
    </ReadingListProvider>
  );
}

export default App;
