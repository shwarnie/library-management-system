import { useEffect, useState } from 'react';
import {
  createAdminSpace,
  getAdminSpaces,
  updateAdminSpace,
} from '../services/api.js';
import useDocumentTitle from '../utils/useDocumentTitle.js';

const emptyForm = {
  name: '',
  description: '',
  type: '',
  location: '',
  floor: '',
  capacity: 1,
  facilities: '',
  imageUrl: '',
  openingTime: '08:00',
  closingTime: '20:00',
  maxBookingMinutes: 240,
  isActive: true,
};

function toForm(space) {
  return {
    name: space.name ?? '',
    description: space.description ?? '',
    type: space.type ?? '',
    location: space.location ?? '',
    floor: space.floor ?? '',
    capacity: space.capacity ?? 1,
    facilities: (space.facilities ?? []).join(', '),
    imageUrl: space.imageUrl ?? '',
    openingTime: space.openingTime ?? '08:00',
    closingTime: space.closingTime ?? '20:00',
    maxBookingMinutes: space.maxBookingMinutes ?? 240,
    isActive: space.isActive ?? true,
  };
}

function toPayload(form) {
  return {
    name: form.name.trim(),
    description: form.description.trim() || undefined,
    type: form.type.trim() || undefined,
    location: form.location.trim() || undefined,
    floor: form.floor.trim() || undefined,
    capacity: Number(form.capacity),
    facilities: form.facilities
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean),
    imageUrl: form.imageUrl.trim() || undefined,
    openingTime: form.openingTime || undefined,
    closingTime: form.closingTime || undefined,
    maxBookingMinutes: Number(form.maxBookingMinutes) || undefined,
    isActive: Boolean(form.isActive),
  };
}

function AdminSpacesPage() {
  useDocumentTitle('Manage study spaces');
  const [spaces, setSpaces] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  async function loadSpaces() {
    try {
      const data = await getAdminSpaces();
      setSpaces(Array.isArray(data) ? data : []);
    } catch (loadError) {
      setError(loadError.message);
    }
  }

  useEffect(() => {
    loadSpaces();
  }, []);

  function updateField(name, value) {
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setMessage('');
    setIsLoading(true);
    try {
      const payload = toPayload(form);
      if (editingId) {
        await updateAdminSpace(editingId, payload);
        setMessage('Space updated.');
      } else {
        await createAdminSpace(payload);
        setMessage('Space created.');
      }
      setForm(emptyForm);
      setEditingId(null);
      await loadSpaces();
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setIsLoading(false);
    }
  }

  function startEdit(space) {
    setEditingId(space.id);
    setForm(toForm(space));
    setError('');
    setMessage('');
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(emptyForm);
  }

  async function toggleActive(space) {
    setError('');
    setMessage('');
    try {
      await updateAdminSpace(space.id, { isActive: !space.isActive });
      setMessage(`Space ${space.isActive ? 'deactivated' : 'activated'}.`);
      await loadSpaces();
    } catch (updateError) {
      setError(updateError.message);
    }
  }

  return (
    <div className="admin-page">
      <section className="catalog-hero">
        <p className="eyebrow">LIBRARIAN CONSOLE</p>
        <h1>Manage study spaces</h1>
      </section>
      {error && <p className="form-error" role="alert">{error}</p>}
      {message && <p className="form-success" role="status">{message}</p>}

      <section className="admin-section" aria-labelledby="space-form-heading">
        <h2 id="space-form-heading">{editingId ? 'Edit space' : 'Add a space'}</h2>
        <form className="account-form" onSubmit={handleSubmit}>
          <label>
            Name
            <input value={form.name} onChange={(e) => updateField('name', e.target.value)} required />
          </label>
          <label>
            Description
            <input value={form.description} onChange={(e) => updateField('description', e.target.value)} />
          </label>
          <label>
            Type
            <input value={form.type} onChange={(e) => updateField('type', e.target.value)} />
          </label>
          <label>
            Location
            <input value={form.location} onChange={(e) => updateField('location', e.target.value)} />
          </label>
          <label>
            Floor
            <input value={form.floor} onChange={(e) => updateField('floor', e.target.value)} />
          </label>
          <label>
            Capacity
            <input type="number" min="1" value={form.capacity} onChange={(e) => updateField('capacity', e.target.value)} required />
          </label>
          <label>
            Facilities (comma separated)
            <input value={form.facilities} onChange={(e) => updateField('facilities', e.target.value)} />
          </label>
          <label>
            Image URL
            <input value={form.imageUrl} onChange={(e) => updateField('imageUrl', e.target.value)} />
          </label>
          <label>
            Opening time
            <input value={form.openingTime} onChange={(e) => updateField('openingTime', e.target.value)} />
          </label>
          <label>
            Closing time
            <input value={form.closingTime} onChange={(e) => updateField('closingTime', e.target.value)} />
          </label>
          <label>
            Max booking minutes
            <input type="number" min="1" value={form.maxBookingMinutes} onChange={(e) => updateField('maxBookingMinutes', e.target.value)} />
          </label>
          <label className="checkbox-row">
            <input type="checkbox" checked={form.isActive} onChange={(e) => updateField('isActive', e.target.checked)} />
            Active
          </label>
          <div className="admin-actions">
            <button className="button button-primary" type="submit" disabled={isLoading}>
              {isLoading ? 'Saving…' : editingId ? 'Update space' : 'Create space'}
            </button>
            {editingId && (
              <button className="button button-secondary" type="button" onClick={cancelEdit}>
                Cancel edit
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="admin-section" aria-labelledby="space-list-heading">
        <h2 id="space-list-heading">Existing spaces</h2>
        {spaces.length === 0 ? (
          <p>No spaces found.</p>
        ) : (
          <div className="admin-list">
            {spaces.map((space) => (
              <article key={space.id}>
                <div>
                  <strong>{space.name}</strong>
                  <span>{space.type}</span>
                  <small>
                    {space.location} · {space.floor} · capacity {space.capacity} · {space.isActive ? 'active' : 'inactive'}
                  </small>
                </div>
                <div className="admin-actions">
                  <button className="button button-secondary" type="button" onClick={() => startEdit(space)}>
                    Edit
                  </button>
                  <button className="button button-secondary" type="button" onClick={() => toggleActive(space)}>
                    {space.isActive ? 'Deactivate' : 'Activate'}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default AdminSpacesPage;
