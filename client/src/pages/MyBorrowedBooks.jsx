import { useEffect, useState } from 'react';
import { getMyBorrowRequests } from '../services/api.js';
import useDocumentTitle from '../utils/useDocumentTitle.js';

function daysBetween(a, b) {
  return Math.ceil((new Date(b) - new Date(a)) / (1000 * 60 * 60 * 24));
}

function MyBorrowedBooks() {
  useDocumentTitle('My borrowed books');
  const [requests, setRequests] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMyBorrowRequests()
      .then(setRequests)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const today = new Date();

  return (
    <section className="form-page" aria-labelledby="borrowed-heading">
      <p className="eyebrow">MY BORROWED BOOKS</p>
      <h1 id="borrowed-heading">My borrowed books</h1>
      {error && <p className="form-error" role="alert">{error}</p>}
      {loading && <p>Loading…</p>}
      {!loading && requests.length === 0 && <p>You have no borrow requests.</p>}

      <div className="admin-list">
        {requests.map((r) => {
          const due = r.dueDate ? new Date(r.dueDate) : null;
          const remaining = due ? daysBetween(today, due) : null;
          const overdue = due && due < today && r.status !== 'RETURNED';
          const warning = due && remaining !== null && remaining <= 3 && remaining >= 0;
          return (
            <article key={r.id} className="admin-list-item">
              <div>
                <strong>{r.bookTitle}</strong>
                <span>{r.bookAuthor}</span>
                <small>Reference: {r.id}</small>
                <small>Request date: {new Date(r.requestDate).toLocaleDateString()}</small>
                <small>Status: {r.status}</small>
                {r.dueDate && <small>Due date: {new Date(r.dueDate).toLocaleDateString()}</small>}
                {r.returnDate && <small>Return date: {new Date(r.returnDate).toLocaleDateString()}</small>}
                {remaining !== null && r.status !== 'RETURNED' && (
                  <small>
                    {overdue
                      ? `${Math.abs(remaining)} days overdue`
                      : `${remaining} days remaining`}
                  </small>
                )}
                {r.fineAmount > 0 && <small>Fine: KES {r.fineAmount}</small>}
                {warning && <small style={{ color: 'red' }}>Due soon!</small>}
                {overdue && <small style={{ color: 'red' }}>Overdue!</small>}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export default MyBorrowedBooks;
