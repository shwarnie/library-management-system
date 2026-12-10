import { Link, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import { ReadingListProvider } from './context/ReadingListContext.jsx';
import BookDetail from './pages/BookDetail.jsx';
import BorrowRequestPage from './pages/BorrowRequestPage.jsx';
import DiscoverBooksPage from './pages/DiscoverBooksPage.jsx';
import ForgotPasswordPage from './pages/ForgotPasswordPage.jsx';
import AdminPage from './pages/AdminPage.jsx';
import HomePage from './pages/HomePage.jsx';
import LoginPage from './pages/LoginPage.jsx';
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
            <Route path="/login" element={<LoginPage />} />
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
          <span>Shani finds</span>
          <span>Find a story worth taking home.</span>
        </footer>
      </div>
    </ReadingListProvider>
  );
}

export default App;
