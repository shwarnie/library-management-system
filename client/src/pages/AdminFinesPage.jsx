import { useEffect, useState } from 'react';
import {
  getAdminBorrowRequests,
  refreshAdminOverdueFines,
} from '../services/api.js';
import useDocumentTitle from '../utils/useDocumentTitle.js';

function AdminFinesPage() {
  useDocumentTitle('Manage fines');
  const [requests, setRequests] = useState([]);
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  async function load() {
    try {
      const data = await getAdminBorrowRequests();
      setRequests(Array.isArray(data) ? data : []);
    } catch (loadError) {
      setError(loadError.message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function refreshFines() {
    setError('');
    setMessage('');
    setIsLoading(true);
    try {
      await refreshAdminOverdueFines();
      setMessage('Overdue fines refreshed.');
      await load();
    } catch (refreshError) {
      setError(refreshError.message);
    } finally {
      setIsLoading(false);
    }
  }

  const filtered = requests.filter((request) => {
    const text = `${request.bookTitle ?? ''} ${request.bookAuthor ?? ''} ${request.user?.name ?? ''} ${request.user?.email ?? ''}`.toLowerCase();
    if (query.trim() && !text.includes(query.trim().toLowerCase())) return false;
    return (request.fineAmount ?? 0) > 0 || request.status === 'OVERDUE';
  });

  return (
    <div className="admin-page">
      <section className="catalog-hero">
        <p className="eyebrow">LIBRARIAN CONSOLE</p>
        <h1>Manage fines</h1>
        <button className="button button-secondary" type="button" onClick={refreshFines} disabled={isLoading}>
          {isLoading ? 'Refreshing…' : 'Refresh overdue fines'}
        </button>
      </section>
      {error && <p className="form-error" role="alert">{error}</p>}
      {message && <p className="form-success" role="status">{message}</p>}

      <section className="admin-section" aria-labelledby="fine-search-heading">
        <h2 id="fine-search-heading">Search fines</h2>
        <label>
          Search by patron, book or author
          <input value={query} onChange={(event) => setQuery(event.target.value)} />
        </label>
      </section>

      <section className="admin-section" aria-labelledby="fine-list-heading">
        <h2 id="fine-list-heading">Overdue and fined books</h2>
        {filtered.length === 0 ? (
          <p>No fined or overdue records found.</p>
        ) : (
          <div className="admin-list">
            {filtered.map((request) => (
              <article key={request.id}>
                <div>
                  <strong>{request.bookTitle}</strong>
                  <span>{request.bookAuthor}</span>
                  <small>
                    {request.user?.name} · {request.status} · due {request.dueDate ?? 'n/a'} · fine KES {request.fineAmount ?? 0}
                  </small>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default AdminFinesPage;
