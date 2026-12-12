import { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import {
  authenticatedApiRequest,
  getApiErrorMessage,
} from '../api';

function SpaceBookingPage() {
  const [spaces, setSpaces] = useState([]);
  const [loadingSpaces, setLoadingSpaces] = useState(true);
  const [spaceError, setSpaceError] = useState('');
  const [values, setValues] = useState({
    spaceId: '',
    date: '',
    startTime: '',
    endTime: '',
  });
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function loadSpaces() {
      try {
        const result = await authenticatedApiRequest('/bookings/spaces', {
          signal: controller.signal,
        });
        if (!Array.isArray(result)) {
          throw new Error('The API returned an invalid spaces response.');
        }
        setSpaces(result);
      } catch (requestError) {
        if (requestError.name !== 'AbortError') {
          setSpaceError(getApiErrorMessage(requestError));
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoadingSpaces(false);
        }
      }
    }

    loadSpaces();

    return () => controller.abort();
  }, []);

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

    if (!values.spaceId) {
      setError('Select a space before submitting the booking.');
      return;
    }

    setSubmitting(true);
    setError('');
    setNotice('');

    authenticatedApiRequest('/bookings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        spaceId: Number(values.spaceId),
        bookingDate: values.date,
        startTime: values.startTime,
        endTime: values.endTime,
      }),
    })
      .then(() => {
        setNotice('Booking request submitted.');
        setValues((current) => ({
          ...current,
          startTime: '',
          endTime: '',
        }));
      })
      .catch((requestError) => {
        setError(getApiErrorMessage(requestError));
      })
      .finally(() => setSubmitting(false));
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
        {spaceError && <p className="error-message" role="alert">{spaceError}</p>}
        {!loadingSpaces && !spaceError && spaces.length === 0 && (
          <p className="booking-unavailable" role="status">
            No spaces are configured yet. A librarian can add spaces through
            the administrative API.
          </p>
        )}
        <form className="auth-form" onSubmit={handleSubmit}>
          <label>
            Space
            <select
              name="spaceId"
              value={values.spaceId}
              onChange={updateField}
              required
              disabled={loadingSpaces || spaces.length === 0}
            >
              <option value="">
                {loadingSpaces ? 'Loading spaces...' : 'Select a space'}
              </option>
              {spaces.map((space) => (
                <option key={space.id} value={space.id}>
                  {space.name} (capacity {space.capacity})
                </option>
              ))}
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
          {notice && <p className="success-message" role="status">{notice}</p>}
          <button
            type="submit"
            className="action-button"
            disabled={loadingSpaces || spaces.length === 0 || submitting}
          >
            {submitting ? 'Submitting...' : 'Request booking'}
          </button>
        </form>
      </section>
    </main>
  );
}

export default SpaceBookingPage;
