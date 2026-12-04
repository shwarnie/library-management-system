import { useState } from 'react';

const STUDY_SPACES = [
  { id: 'quiet-room', name: 'Quiet Study Room' },
  { id: 'collaboration-room', name: 'Collaboration Room' },
  { id: 'window-desk', name: 'Window Desk' },
];

function SpaceBookingPage() {
  const [studySpace, setStudySpace] = useState('');
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  function handleSubmit(event) {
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

    setMessage('Your booking details are ready. Online booking is not available yet.');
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
            required
          >
            <option value="">Choose a space</option>
            {STUDY_SPACES.map((space) => (
              <option value={space.id} key={space.id}>
                {space.name}
              </option>
            ))}
          </select>
        </label>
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
        <button className="button button-primary" type="submit">
          Review booking
        </button>
      </form>
    </section>
  );
}

export default SpaceBookingPage;
