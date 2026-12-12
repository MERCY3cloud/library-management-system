import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { apiRequest, getApiErrorMessage } from '../api';

function LoginPage() {
  const [values, setValues] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const location = useLocation();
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
      const result = await apiRequest('/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });

      if (typeof result?.access_token !== 'string' || !result.access_token) {
        throw new Error('The login response did not contain an access token.');
      }

      localStorage.setItem('access_token', result.access_token);
      const destination = location.state?.from;
      const redirectTo = destination
        ? `${destination.pathname}${destination.search || ''}${destination.hash || ''}`
        : '/';
      navigate(redirectTo, { replace: true });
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
          <p className="eyebrow">WELCOME BACK</p>
          <h1>Log in to your <span>library.</span></h1>
        </div>
      </header>

      <section className="auth-section">
        {location.state?.message && (
          <p className="success-message" role="status">
            {location.state.message}
          </p>
        )}
        <form className="auth-form" onSubmit={handleSubmit}>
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
              autoComplete="current-password"
              maxLength="72"
              required
            />
          </label>
          {error && <p className="error-message" role="alert">{error}</p>}
          <button type="submit" className="action-button" disabled={loading}>
            {loading ? 'Logging in...' : 'Log in'}
          </button>
          <p>
            Need an account? <Link to="/register">Register here</Link>
          </p>
        </form>
      </section>
    </main>
  );
}

export default LoginPage;
