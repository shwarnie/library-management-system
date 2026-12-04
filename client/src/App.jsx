import { Link, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import { ReadingListProvider } from './context/ReadingListContext.jsx';
import BookDetail from './pages/BookDetail.jsx';
import HomePage from './pages/HomePage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import SpaceBookingPage from './pages/SpaceBookingPage.jsx';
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

function App() {
  return (
    <ReadingListProvider>
      <div className="app-shell">
        <Navbar />

        <main className="main-content">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/books/:id" element={<BookDetail />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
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
                  <section className="form-page" aria-labelledby="borrow-heading">
                    <p className="eyebrow">BORROW A BOOK</p>
                    <h1 id="borrow-heading">Borrow requests are not available yet</h1>
                    <p>
                      You are signed in, but this library does not currently provide
                      a borrow-request API.
                    </p>
                  </section>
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
