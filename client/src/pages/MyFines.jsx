import { useEffect, useState } from 'react';
import { getMyBorrowRequests } from '../services/api.js';
import useDocumentTitle from '../utils/useDocumentTitle.js';

function MyFines() {
  useDocumentTitle('My fines');
  const [requests, setRequests] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMyBorrowRequests()
      .then(setRequests)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const fined = requests.filter((r) => (r.fineAmount || 0) > 0);
  const total = fined.reduce((s, r) => s + (r.fineAmount || 0), 0);
  const outstanding = total; // no payment records yet
  const overdueCount = requests.filter((r) => r.status === 'OVERDUE').length;

  return (
    <section className="form-page" aria-labelledby="fines-heading">
      <p className="eyebrow">MY FINES</p>
      <h1 id="fines-heading">My fines</h1>
      {error && <p className="form-error" role="alert">{error}</p>}
      {loading && <p>Loading…</p>}

      <div className="summary-cards">
        <div>Total accumulated: KES {total}</div>
        <div>Outstanding: KES {outstanding}</div>
        <div>Paid: KES 0</div>
        <div>Waived: KES 0</div>
        <div>Overdue books: {overdueCount}</div>
      </div>

      {!loading && fined.length === 0 && (
        <p>You have no outstanding library fines.</p>
      )}

      <div className="admin-list">
        {fined.map((r) => (
          <article key={r.id} className="admin-list-item">
            <div>
              <strong>{r.bookTitle}</strong>
              <span>{r.bookAuthor}</span>
              <small>Borrowing reference: {r.id}</small>
              <small>Borrowing date: {new Date(r.requestDate).toLocaleDateString()}</small>
              <small>Original due date: {r.dueDate ? new Date(r.dueDate).toLocaleDateString() : '—'}</small>
              <small>Return date: {r.returnDate ? new Date(r.returnDate).toLocaleDateString() : '—'}</small>
              <small>Total assessed fine: KES {r.fineAmount}</small>
              <small>Outstanding balance: KES {r.fineAmount}</small>
              <small>Status: {r.returnDate ? 'Returned (fine owed)' : 'Overdue'}</small>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export default MyFines;
