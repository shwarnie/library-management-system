import { useEffect, useState } from 'react';
import { cancelSpaceBooking, getMyBookings, rescheduleSpaceBooking } from '../services/api.js';
import useDocumentTitle from '../utils/useDocumentTitle.js';

const TABS = ['All', 'Pending', 'Confirmed', 'Upcoming', 'Completed', 'Cancelled', 'Rejected', 'No-show'];

function statusColor(status, date) {
  const today = new Date().toISOString().slice(0, 10);
  if (status === 'CONFIRMED' && date >= today) return 'blue'; // upcoming
  if (status === 'CONFIRMED') return 'green';
  if (status === 'PENDING') return 'yellow';
  if (status === 'CANCELLED' || status === 'REJECTED') return 'red';
  if (status === 'NO_SHOW') return 'red';
  return 'grey';
}

function isCompleted(b) {
  const today = new Date().toISOString().slice(0, 10);
  return b.status === 'CONFIRMED' && b.date < today;
}

function MyBookingsPage() {
  useDocumentTitle('My space bookings');
  const [bookings, setBookings] = useState([]);
  const [tab, setTab] = useState('All');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [rescheduleId, setRescheduleId] = useState(null);
  const [rescheduleForm, setRescheduleForm] = useState({ date: '', startTime: '', endTime: '' });

  async function load() {
    setLoading(true);
    try {
      const data = await getMyBookings();
      setBookings(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function filtered() {
    const today = new Date().toISOString().slice(0, 10);
    return bookings.filter((b) => {
      if (tab === 'All') return true;
      if (tab === 'Pending') return b.status === 'PENDING';
      if (tab === 'Confirmed') return b.status === 'CONFIRMED' && b.date >= today;
      if (tab === 'Upcoming') return b.status === 'CONFIRMED' && b.date >= today;
      if (tab === 'Completed') return isCompleted(b);
      if (tab === 'Cancelled') return b.status === 'CANCELLED';
      if (tab === 'Rejected') return b.status === 'REJECTED';
      if (tab === 'No-show') return b.status === 'NO_SHOW';
      return true;
    });
  }

  async function handleCancel(id) {
    if (!window.confirm('Cancel this booking?')) return;
    try {
      await cancelSpaceBooking(id, 'Cancelled by patron');
      setMessage('Booking cancelled.');
      load();
    } catch (e) {
      setError(e.message);
    }
  }

  function startReschedule(booking) {
    setRescheduleId(booking.id);
    setRescheduleForm({
      date: booking.date,
      startTime: booking.startTime,
      endTime: booking.endTime,
    });
    setError('');
    setMessage('');
  }

  async function submitReschedule(event) {
    event.preventDefault();
    if (!rescheduleId) return;
    try {
      await rescheduleSpaceBooking(rescheduleId, rescheduleForm);
      setMessage('Booking rescheduled.');
      setRescheduleId(null);
      load();
    } catch (e) {
      setError(e.message);
    }
  }

  function handlePrint(b) {
    const w = window.open('', '_blank');
    w.document.write(`<pre>${JSON.stringify(b, null, 2)}</pre>`);
    w.document.close();
    w.print();
  }

  const list = filtered();
  const counts = {
    all: bookings.length,
    pending: bookings.filter((b) => b.status === 'PENDING').length,
    confirmed: bookings.filter((b) => b.status === 'CONFIRMED').length,
    upcoming: bookings.filter((b) => b.status === 'CONFIRMED' && b.date >= new Date().toISOString().slice(0, 10)).length,
    completed: bookings.filter(isCompleted).length,
    cancelled: bookings.filter((b) => b.status === 'CANCELLED').length,
  };

  return (
    <section className="form-page" aria-labelledby="my-bookings-heading">
      <p className="eyebrow">MY SPACE BOOKINGS</p>
      <h1 id="my-bookings-heading">My space bookings</h1>

      <div className="summary-cards">
        <div>Total: {counts.all}</div>
        <div>Pending: {counts.pending}</div>
        <div>Confirmed: {counts.confirmed}</div>
        <div>Upcoming: {counts.upcoming}</div>
        <div>Completed: {counts.completed}</div>
        <div>Cancelled: {counts.cancelled}</div>
      </div>

      <div className="tab-row">
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            className={tab === t ? 'button button-primary' : 'button button-secondary'}
            onClick={() => setTab(t)}
          >
            {t}
          </button>
        ))}
      </div>

      {error && <p className="form-error" role="alert">{error}</p>}
      {message && <p className="form-success" role="status">{message}</p>}
      {rescheduleId && (
        <form className="account-form" onSubmit={submitReschedule}>
          <h2>Reschedule booking</h2>
          <label>
            New date
            <input
              type="date"
              value={rescheduleForm.date}
              onChange={(event) =>
                setRescheduleForm((current) => ({ ...current, date: event.target.value }))
              }
              required
            />
          </label>
          <label>
            Start time
            <input
              type="time"
              value={rescheduleForm.startTime}
              onChange={(event) =>
                setRescheduleForm((current) => ({ ...current, startTime: event.target.value }))
              }
              required
            />
          </label>
          <label>
            End time
            <input
              type="time"
              value={rescheduleForm.endTime}
              onChange={(event) =>
                setRescheduleForm((current) => ({ ...current, endTime: event.target.value }))
              }
              required
            />
          </label>
          <div className="admin-actions">
            <button className="button button-primary" type="submit">
              Confirm reschedule
            </button>
            <button
              className="button button-secondary"
              type="button"
              onClick={() => setRescheduleId(null)}
            >
              Cancel
            </button>
          </div>
        </form>
      )}
      {loading && <p>Loading…</p>}

      {!loading && list.length === 0 && <p>No bookings in this category.</p>}

      <div className="admin-list">
        {list.map((b) => {
          const color = statusColor(b.status, b.date);
          const canCancel = b.status === 'PENDING' || b.status === 'CONFIRMED';
          const canReschedule = b.status === 'CONFIRMED';
          const duration =
            (new Date(`1970-01-01T${b.endTime}`) - new Date(`1970-01-01T${b.startTime}`)) / 60000;
          return (
            <article key={b.id} className="admin-list-item">
              <div>
                <strong>{b.space?.name || 'Space'}</strong>
                <span>Ref: {b.reference || b.id}</span>
                <small>
                  {b.date} · {b.startTime}–{b.endTime} · {duration} min
                </small>
                <small>Location: {b.space?.location || '—'}</small>
                <small>Occupants: {b.occupants}</small>
                <small>Created: {new Date(b.createdAt).toLocaleString()}</small>
                <small style={{ color }}>
                  Status: {b.status}
                </small>
              </div>
              <div className="admin-actions">
                <button type="button" onClick={() => handlePrint(b)}>
                  Print
                </button>
                {canCancel && (
                  <button type="button" onClick={() => handleCancel(b.id)}>
                    Cancel
                  </button>
                )}
                {canReschedule && (
                  <button type="button" onClick={() => startReschedule(b)}>
                    Reschedule
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export default MyBookingsPage;
