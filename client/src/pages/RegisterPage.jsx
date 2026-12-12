import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { apiRequest, getApiErrorMessage } from '../api';

function RegisterPage() {
  const [values, setValues] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  function updateField(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError('');

    try {
      const result = await apiRequest('/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });

      if (!result?.user) {
        throw new Error('The registration response did not contain a user.');
      }

      navigate('/login', {
        replace: true,
        state: {
          message: result.message || 'Registration successful. Please log in.',
        },
      });
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="page-container">
      <header className="hero-section">
        <Navbar />
        <div className="hero-content">
          <p className="eyebrow">JOIN OUR LIBRARY</p>
          <h1>Create your <span>account.</span></h1>
        </div>
      </header>

      <section className="auth-section">
        <form className="auth-form" onSubmit={handleSubmit}>
          <label>
            Name
            <input
              type="text"
              name="name"
              value={values.name}
              onChange={updateField}
              autoComplete="name"
              maxLength="100"
              required
            />
          </label>
          <label>
            Email
            <input
              type="email"
              name="email"
              value={values.email}
              onChange={updateField}
              autoComplete="email"
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              name="password"
              value={values.password}
              onChange={updateField}
              autoComplete="new-password"
              minLength="8"
              maxLength="72"
              required
            />
          </label>
          {error && <p className="error-message" role="alert">{error}</p>}
          <button type="submit" className="action-button" disabled={loading}>
            {loading ? 'Creating account...' : 'Create account'}
          </button>
          <p>
            Already registered? <Link to="/login">Log in</Link>
          </p>
        </form>
      </section>
    </main>
  );
}

export default RegisterPage;
