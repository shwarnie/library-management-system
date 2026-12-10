import { useEffect, useState } from 'react';
import { createSpaceBooking, getSpaces } from '../services/api.js';
import useDocumentTitle from '../utils/useDocumentTitle.js';

function SpaceBookingPage() {
  useDocumentTitle('Book a study space');
  const [studySpace, setStudySpace] = useState('');
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [spaces, setSpaces] = useState([]);
  const [isLoadingSpaces, setIsLoadingSpaces] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    getSpaces({ signal: controller.signal })
      .then(setSpaces)
      .catch((spacesError) => {
        if (spacesError.name !== 'AbortError') {
          setError(spacesError.message);
        }
      })
      .finally(() => setIsLoadingSpaces(false));

    return () => controller.abort();
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setMessage('');

    if (!studySpace || !date || !startTime || !endTime) {
      setError('Please complete every field before continuing.');
      return;
    }
    if (endTime <= startTime) {
      setError('End time must be later than start time.');
      return;
    }

    setIsSubmitting(true);
    try {
      const booking = await createSpaceBooking({
        spaceId: Number(studySpace),
        date,
        startTime,
        endTime,
      });
      setMessage(`Your booking is confirmed (booking ${booking.id}).`);
    } catch (bookingError) {
      setError(bookingError.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="form-page" aria-labelledby="booking-heading">
      <p className="eyebrow">FIND A PLACE TO READ</p>
      <h1 id="booking-heading">Book a study space</h1>
      <form className="account-form" onSubmit={handleSubmit}>
        <label>
          Study space
          <select
            value={studySpace}
            onChange={(event) => setStudySpace(event.target.value)}
            disabled={isLoadingSpaces || spaces.length === 0}
            required
          >
            <option value="">
              {isLoadingSpaces ? 'Loading spaces…' : 'Choose a space'}
            </option>
            {spaces.map((space) => (
              <option value={space.id} key={space.id}>
                {space.name}
              </option>
            ))}
          </select>
        </label>
        {!isLoadingSpaces && spaces.length === 0 && !error && (
          <p className="form-error" role="status">
            No study spaces are available.
          </p>
        )}
        <label>
          Date
          <input
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
            required
          />
        </label>
        <label>
          Start time
          <input
            type="time"
            value={startTime}
            onChange={(event) => setStartTime(event.target.value)}
            required
          />
        </label>
        <label>
          End time
          <input
            type="time"
            value={endTime}
            onChange={(event) => setEndTime(event.target.value)}
            required
          />
        </label>
        {error && <p className="form-error" role="alert">{error}</p>}
        {message && <p className="form-success" role="status">{message}</p>}
        <button
          className="button button-primary"
          type="submit"
          disabled={isLoadingSpaces || spaces.length === 0 || isSubmitting}
        >
          {isSubmitting ? 'Booking…' : 'Book this space'}
        </button>
      </form>
    </section>
  );
}

export default SpaceBookingPage;
