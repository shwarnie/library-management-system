import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getPatronDashboard } from '../services/api.js';
import { useReadingList } from '../context/ReadingListContext.jsx';
import useDocumentTitle from '../utils/useDocumentTitle.js';

function PatronDashboard() {
  useDocumentTitle('My dashboard');
  const { books } = useReadingList();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getPatronDashboard()
      .then(setData)
      .catch((e) => setError(e.message));
  }, []);

  const d = data || {};

  const cards = [
    { label: 'Currently borrowed', value: d.currentlyBorrowedBooks ?? 0 },
    { label: 'Pending requests', value: d.pendingBorrowRequests ?? 0 },
    { label: 'Approved requests', value: d.approvedBorrowRequests ?? 0 },
    { label: 'Books due soon', value: d.booksDueSoon ?? 0 },
    { label: 'Overdue books', value: d.overdueBooks ?? 0 },
    { label: 'Returned books', value: d.returnedBooks ?? 0 },
    { label: 'Reading list', value: books.length },
    { label: 'Confirmed bookings', value: d.confirmedSpaceBookings ?? 0 },
    { label: 'Upcoming reservations', value: d.upcomingReservations ?? 0 },
    { label: 'Cancelled reservations', value: d.cancelledReservations ?? 0 },
    { label: 'Outstanding fines (KES)', value: d.outstandingFines ?? 0 },
  ];

  const quickActions = [
    { label: 'Browse Books', to: '/discover' },
    { label: 'Read Online', to: '/read-online' },
    { label: 'Request to Borrow', to: '/borrow-request' },
    { label: 'Reserve a Study Space', to: '/space-booking' },
    { label: 'My Space Bookings', to: '/my-bookings' },
    { label: 'My Borrowed Books', to: '/my-borrowed' },
    { label: 'My Reading List', to: '/' },
    { label: 'My Fines', to: '/my-fines' },
    { label: 'Contact Library', to: '/contact' },
  ];

  return (
    <section className="form-page" aria-labelledby="dashboard-heading">
      <p className="eyebrow">PATRON DASHBOARD</p>
      <h1 id="dashboard-heading">My dashboard</h1>
      {error && <p className="form-error" role="alert">{error}</p>}

      <div className="summary-cards">
        {cards.map((c) => (
          <div key={c.label}>
            <strong>{c.value}</strong>
            <div>{c.label}</div>
          </div>
        ))}
      </div>

      <h2>Quick actions</h2>
      <div className="tab-row">
        {quickActions.map((a) => (
          <Link key={a.label} className="button button-secondary" to={a.to}>
            {a.label}
          </Link>
        ))}
      </div>
    </section>
  );
}

export default PatronDashboard;
