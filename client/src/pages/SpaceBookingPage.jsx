import { useState } from 'react';
import Navbar from '../components/Navbar';

function SpaceBookingPage() {
  const [values, setValues] = useState({
    space: '',
    date: '',
    startTime: '',
    endTime: '',
  });
  const [error, setError] = useState('');

  function updateField(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (!values.date || !values.startTime || !values.endTime) {
      setError('Please provide a date, start time, and end time.');
      return;
    }

    if (values.endTime <= values.startTime) {
      setError('End time must be later than start time.');
      return;
    }

    if (!values.space) {
      setError('No space can be selected because the backend has no configured spaces.');
      return;
    }

    setError(
      'Bookings are not available yet: the backend does not provide spaces or a booking endpoint.',
    );
  }

  return (
    <main className="page-container">
      <header className="hero-section">
        <Navbar />
        <div className="hero-content">
          <p className="eyebrow">PLAN YOUR VISIT</p>
          <h1>Book a <span>space.</span></h1>
        </div>
      </header>

      <section className="auth-section">
        <p className="booking-unavailable" role="status">
          Space booking is not connected because the backend has no space data,
          booking model, or booking API endpoint.
        </p>
        <form className="auth-form" onSubmit={handleSubmit}>
          <label>
            Space
            <select
              name="space"
              value={values.space}
              onChange={updateField}
            >
              <option value="">No spaces are configured</option>
            </select>
          </label>
          <label>
            Date
            <input
              type="date"
              name="date"
              value={values.date}
              onChange={updateField}
              required
            />
          </label>
          <label>
            Start time
            <input
              type="time"
              name="startTime"
              value={values.startTime}
              onChange={updateField}
              required
            />
          </label>
          <label>
            End time
            <input
              type="time"
              name="endTime"
              value={values.endTime}
              onChange={updateField}
              required
            />
          </label>
          {error && <p className="error-message" role="alert">{error}</p>}
          <button type="submit" className="action-button">
            Request booking
          </button>
        </form>
      </section>
    </main>
  );
}

export default SpaceBookingPage;
