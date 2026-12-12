import { useEffect, useState } from 'react';
import { getNotifications, markNotificationRead } from '../services/api.js';
import useDocumentTitle from '../utils/useDocumentTitle.js';

function NotificationsPage() {
  useDocumentTitle('Notifications');
  const [notifications, setNotifications] = useState([]);
  const [error, setError] = useState('');

  async function load() {
    try {
      const data = await getNotifications();
      setNotifications(Array.isArray(data) ? data : []);
    } catch (loadError) {
      setError(loadError.message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function markRead(id) {
    try {
      await markNotificationRead(id);
      setNotifications((current) =>
        current.map((item) => (item.id === id ? { ...item, read: true } : item)),
      );
    } catch (markError) {
      setError(markError.message);
    }
  }

  return (
    <div className="admin-page">
      <section className="catalog-hero">
        <p className="eyebrow">NOTIFICATIONS</p>
        <h1>Your notifications</h1>
      </section>
      {error && <p className="form-error" role="alert">{error}</p>}
      {notifications.length === 0 ? (
        <p>No notifications yet.</p>
      ) : (
        <div className="admin-list">
          {notifications.map((notification) => (
            <article key={notification.id}>
              <div>
                <strong>{notification.title}</strong>
                <span>{notification.message}</span>
                <small>{new Date(notification.createdAt).toLocaleString()}</small>
              </div>
              {!notification.read && (
                <button
                  className="button button-secondary"
                  type="button"
                  onClick={() => markRead(notification.id)}
                >
                  Mark read
                </button>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export default NotificationsPage;
