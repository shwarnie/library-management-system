import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import {
  getAdminBookings,
  getAdminBorrowRequests,
  updateBookingStatus,
  updateBorrowRequestStatus,
} from '../services/api.js';
import useDocumentTitle from '../utils/useDocumentTitle.js';

function AdminPage() {
  useDocumentTitle('Librarian console');
  const [borrowRequests, setBorrowRequests] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function refresh() {
    setError('');
    try {
      const [requests, currentBookings] = await Promise.all([
        getAdminBorrowRequests(),
        getAdminBookings(),
      ]);
      setBorrowRequests(requests);
      setBookings(currentBookings);
    } catch (loadError) {
      setError(loadError.message);
    }
  }

  useEffect(() => {
    let isActive = true;

    async function loadAdminData() {
      try {
        const [requests, currentBookings] = await Promise.all([
          getAdminBorrowRequests(),
          getAdminBookings(),
        ]);
        if (isActive) {
          setBorrowRequests(requests);
          setBookings(currentBookings);
        }
      } catch (loadError) {
        if (isActive) {
          setError(loadError.message);
        }
      }
    }

    loadAdminData();
    return () => {
      isActive = false;
    };
  }, []);

  async function changeBorrowStatus(id, status) {
    setError('');
    setMessage('');
    try {
      await updateBorrowRequestStatus(id, status);
      setMessage('Borrow request updated.');
      await refresh();
    } catch (updateError) {
      setError(updateError.message);
    }
  }

  async function changeBookingStatus(id, status) {
    setError('');
    setMessage('');
    try {
      await updateBookingStatus(id, status);
      setMessage('Booking updated.');
      await refresh();
    } catch (updateError) {
      setError(updateError.message);
    }
  }

  return (
    <div className="admin-page">
      <section className="catalog-hero">
        <p className="eyebrow">LIBRARIAN CONSOLE</p>
        <h1>Manage library activity</h1>
        <Link className="button button-secondary" to="/admin/spaces">
          Manage study spaces
        </Link>
        <Link className="button button-secondary" to="/admin/fines">
          Manage fines
        </Link>
      </section>
      {error && <p className="form-error" role="alert">{error}</p>}
      {message && <p className="form-success" role="status">{message}</p>}

      <section className="admin-section" aria-labelledby="borrow-admin-heading">
        <h2 id="borrow-admin-heading">Borrow requests</h2>
        {borrowRequests.length === 0 ? (
          <p>No borrow requests.</p>
        ) : (
          <div className="admin-list">
            {borrowRequests.map((request) => (
              <article key={request.id}>
                <div>
                  <strong>{request.bookTitle}</strong>
                  <span>{request.bookAuthor}</span>
                  <small>{request.user?.name} · {request.status}</small>
                </div>
                <label>
                  Status
                  <select
                    value={request.status}
                    onChange={(event) => changeBorrowStatus(request.id, event.target.value)}
                  >
                    {['REQUESTED', 'APPROVED', 'BORROWED', 'OVERDUE', 'RETURNED', 'CANCELLED'].map(
                      (status) => (
                        <option value={status} key={status}>{status}</option>
                      ),
                    )}
                  </select>
                </label>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="admin-section" aria-labelledby="booking-admin-heading">
        <h2 id="booking-admin-heading">Space bookings</h2>
        {bookings.length === 0 ? (
          <p>No space bookings.</p>
        ) : (
          <div className="admin-list">
            {bookings.map((booking) => (
              <article key={booking.id}>
                <div>
                  <strong>{booking.space?.name}</strong>
                  <span>{booking.user?.name}</span>
                  <small>{booking.date} · {booking.status}</small>
                </div>
                <label>
                  Status
                  <select
                    value={booking.status}
                    onChange={(event) => changeBookingStatus(booking.id, event.target.value)}
                  >
                    {['PENDING', 'CONFIRMED', 'CANCELLED'].map((status) => (
                      <option value={status} key={status}>{status}</option>
                    ))}
                  </select>
                </label>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default AdminPage;
