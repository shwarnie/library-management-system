import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getUserProfile } from '../services/api.js';
import useDocumentTitle from '../utils/useDocumentTitle.js';

function ProfilePage() {
  useDocumentTitle('Profile');
  const [profile, setProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    getUserProfile({ signal: controller.signal })
      .then(setProfile)
      .catch((profileError) => {
        if (profileError.name !== 'AbortError') {
          setError(profileError.message);
        }
      })
      .finally(() => setIsLoading(false));

    return () => controller.abort();
  }, []);

  return (
    <section className="form-page" aria-labelledby="profile-heading">
      <p className="eyebrow">YOUR ACCOUNT</p>
      <h1 id="profile-heading">Profile</h1>
      <p>View the details of your library account.</p>

      {isLoading && <p>Loading profile…</p>}
      {error && <p className="form-error" role="alert">{error}</p>}

      {!isLoading && !error && profile && (
        <dl className="contact-details">
          <div>
            <dt>Name</dt>
            <dd>{profile.name}</dd>
          </div>
          <div>
            <dt>Email</dt>
            <dd>{profile.email}</dd>
          </div>
          <div>
            <dt>Role</dt>
            <dd>{profile.role}</dd>
          </div>
          <div>
            <dt>User ID</dt>
            <dd>{profile.id}</dd>
          </div>
        </dl>
      )}

      <p className="form-alternative">
        <Link to="/">Return to the catalog</Link>
      </p>
    </section>
  );
}

export default ProfilePage;
