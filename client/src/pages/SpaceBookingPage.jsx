import { useEffect, useState } from 'react';
import { createSpaceBooking, getAvailableSpaces, getSpaces } from '../services/api.js';
import useDocumentTitle from '../utils/useDocumentTitle.js';

const SPACE_TYPES = [
  'Individual study desk',
  'Group discussion room',
  'Quiet reading area',
  'Computer workstation',
  'Research room',
  'Accessible study space',
];

function minutesBetween(start, end) {
  const [sh, sm] = start.split(':').map(Number);
  const [eh, em] = end.split(':').map(Number);
  return eh * 60 + em - (sh * 60 + sm);
}

function SpaceBookingPage() {
  useDocumentTitle('Book a study space');

  const [location, setLocation] = useState('');
  const [spaceType, setSpaceType] = useState('');
  const [noPreference, setNoPreference] = useState(false);
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [occupants, setOccupants] = useState(1);

  const [available, setAvailable] = useState([]);
  const [allSpaces, setAllSpaces] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const [selectedSpace, setSelectedSpace] = useState(null);
  const [isConfirming, setIsConfirming] = useState(false);

  useEffect(() => {
    getSpaces()
      .then(setAllSpaces)
      .catch(() => {});
  }, []);

  async function handleSearch(event) {
    event.preventDefault();
    setError('');
    setMessage('');
    setSelectedSpace(null);
    setAvailable([]);

    if (!date || !startTime || !endTime) {
      setError('Please complete date and time fields.');
      return;
    }
    if (endTime <= startTime) {
      setError('End time must be later than start time.');
      return;
    }
    if (occupants < 1) {
      setError('Number of occupants must be at least 1.');
      return;
    }

    setIsLoading(true);
    setHasSearched(true);
    try {
      const spaces = await getAvailableSpaces({
        date,
        startTime,
        endTime,
        occupants,
        type: noPreference ? undefined : spaceType,
        noPreference,
      });
      setAvailable(spaces);
      if (spaces.length === 0) {
        setError('No matching spaces are available for that period.');
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleConfirm() {
    if (!selectedSpace) return;
    setIsConfirming(true);
    setError('');
    setMessage('');
    try {
      const booking = await createSpaceBooking({
        spaceId: selectedSpace.id,
        date,
        startTime,
        endTime,
        occupants,
      });
      setMessage(
        `Reservation confirmed. Your booking reference is ${booking.reference || booking.id}.`,
      );
      setSelectedSpace(null);
      setAvailable((prev) => prev.filter((s) => s.id !== selectedSpace.id));
    } catch (e) {
      setError(e.message);
    } finally {
      setIsConfirming(false);
    }
  }

  const duration = startTime && endTime ? minutesBetween(startTime, endTime) : 0;

  // unique types present in DB
  const presentTypes = [...new Set(allSpaces.map((s) => s.type).filter(Boolean))];

  return (
    <section className="form-page" aria-labelledby="booking-heading">
      <p className="eyebrow">FIND A PLACE TO READ</p>
      <h1 id="booking-heading">Book a study space</h1>

      <form className="account-form" onSubmit={handleSearch}>
        <label>
          Where would you like to study?
          <select value={location} onChange={(e) => setLocation(e.target.value)}>
            <option value="">No specific location preference</option>
            {[...new Set(allSpaces.map((s) => s.location).filter(Boolean))].map((loc) => (
              <option value={loc} key={loc}>
                {loc}
              </option>
            ))}
          </select>
        </label>

        <label>
          What date would you like to book?
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
        </label>

        <label>
          What time would you like to start?
          <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} required />
        </label>

        <label>
          What time would you like to finish?
          <input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} required />
        </label>

        <label>
          How many people will use the space?
          <input
            type="number"
            min={1}
            value={occupants}
            onChange={(e) => setOccupants(Number(e.target.value))}
            required
          />
        </label>

        <label>
          What type of space would you prefer?
          <select
            value={spaceType}
            onChange={(e) => setSpaceType(e.target.value)}
            disabled={noPreference}
          >
            <option value="">Any type</option>
            {(presentTypes.length ? presentTypes : SPACE_TYPES).map((t) => (
              <option value={t} key={t}>
                {t}
              </option>
            ))}
          </select>
        </label>

        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={noPreference}
            onChange={(e) => setNoPreference(e.target.checked)}
          />
          I have no specific space or location preference
        </label>

        {error && <p className="form-error" role="alert">{error}</p>}
        {message && <p className="form-success" role="status">{message}</p>}

        <button className="button button-primary" type="submit" disabled={isLoading}>
          {isLoading ? 'Searching…' : 'Find Available Spaces'}
        </button>
      </form>

      {hasSearched && (
        <section className="available-spaces" aria-labelledby="available-heading">
          <h2 id="available-heading">Available spaces</h2>
          {available.length === 0 ? (
            <div>
              <p>No matching spaces are available for that period.</p>
              <p>Try a different time slot, a different space type, or fewer occupants.</p>
            </div>
          ) : (
            <div className="featured-grid">
              {available
                .filter((s) => (location ? s.location === location : true))
                .map((space) => (
                  <article className="featured-card" key={space.id}>
                    {space.imageUrl && <img src={space.imageUrl} alt={space.name} />}
                    <span>
                      <strong>{space.name}</strong>
                      <small>{space.type}</small>
                      <small>Location: {space.location || '—'}</small>
                      <small>Floor: {space.floor || '—'}</small>
                      <small>Capacity: {space.capacity}</small>
                      <small>Facilities: {(space.facilities || []).join(', ') || '—'}</small>
                      <small>
                        {date} · {startTime}–{endTime}
                      </small>
                      <small>Status: {space.isActive ? 'Available' : 'Unavailable'}</small>
                    </span>
                    <button
                      className="button button-secondary"
                      type="button"
                      onClick={() => setSelectedSpace(space)}
                    >
                      Reserve Space
                    </button>
                  </article>
                ))}
            </div>
          )}
        </section>
      )}

      {selectedSpace && (
        <section className="booking-summary" aria-labelledby="summary-heading">
          <h2 id="summary-heading">Booking summary</h2>
          <ul>
            <li>Space: {selectedSpace.name}</li>
            <li>Location: {selectedSpace.location || '—'}</li>
            <li>Date: {date}</li>
            <li>Start: {startTime}</li>
            <li>End: {endTime}</li>
            <li>Duration: {duration} minutes</li>
            <li>Occupants: {occupants}</li>
          </ul>
          <p>Rules: respect opening hours and booking duration limits. Cancel if you cannot attend.</p>
          <button
            className="button button-primary"
            type="button"
            disabled={isConfirming}
            onClick={handleConfirm}
          >
            {isConfirming ? 'Confirming…' : 'Confirm Reservation'}
          </button>
          <button
            className="button button-secondary"
            type="button"
            onClick={() => setSelectedSpace(null)}
          >
            Back
          </button>
        </section>
      )}
    </section>
  );
}

export default SpaceBookingPage;
