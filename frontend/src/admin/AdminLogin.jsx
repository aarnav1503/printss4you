import { useState } from 'react';
import { Link } from 'react-router-dom';
import logoImg from '../assets/logo.png';
import { apiRequest } from './api';

export default function AdminLogin({ onSuccess }) {
  const [passcode, setPasscode] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!passcode.trim()) {
      setError('Please enter your admin passcode.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await apiRequest('/api/auth/login', {
        method: 'POST',
        body: { passcode },
      });
      onSuccess();
    } catch (err) {
      setError(err.message || 'Invalid passcode.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="admin-login-wrap">
      <div className="admin-login-card">
        <div className="admin-login-brand">
          <img src={logoImg} alt="Printss4You logo" />
          <span className="status-badge st-quoted">Admin Portal</span>
        </div>
        <h1>Sign in to Admin</h1>
        <p>Manage customer enquiries, production orders, product cards, and storefront details.</p>

        <form onSubmit={handleSubmit}>
          <div className={`field${error ? ' bad' : ''}`}>
            <label htmlFor="admin-passcode">Admin passcode</label>
            <div className="passcode-row">
              <input
                id="admin-passcode"
                type={showPasscode ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Enter passcode"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
              />
              <button
                type="button"
                className="passcode-toggle"
                onClick={() => setShowPasscode((v) => !v)}
                aria-label={showPasscode ? 'Hide passcode' : 'Show passcode'}
              >
                {showPasscode ? 'Hide' : 'Show'}
              </button>
            </div>
            <span className="err">{error}</span>
          </div>

          <button
            className="btn btn-primary"
            type="submit"
            disabled={submitting}
            style={{ width: '100%', justifyContent: 'center', marginTop: '14px' }}
          >
            {submitting ? 'Signing in…' : 'Unlock Admin →'}
          </button>
        </form>

        <div className="admin-login-hint">
          Default local passcode: <code>printss4you-admin</code> (change via{' '}
          <code>ADMIN_PASSCODE</code> in <code>backend/.env</code>).
        </div>

        <div className="admin-login-footer">
          <Link to="/">← Back to storefront</Link>
          <Link to="/track">Order tracker</Link>
        </div>
      </div>
    </div>
  );
}
