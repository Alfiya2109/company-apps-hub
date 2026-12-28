import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Building2, Lock, Mail, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { user, login, register } = useAuth();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (user) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(form.email, form.password);
      } else {
        await register(form);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (email) => {
    setMode('login');
    setForm((prev) => ({ ...prev, email, password: 'Password@123' }));
  };

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <div className="auth-brand">
          <div className="brand-logo">
            <Building2 size={24} />
          </div>
          <h1>Company Apps Hub</h1>
          <p>Sign in to access all company applications</p>
        </div>

        <div className="auth-tabs">
          <button
            type="button"
            className={mode === 'login' ? 'auth-tab active' : 'auth-tab'}
            onClick={() => {
              setMode('login');
              setError('');
            }}
          >
            Sign In
          </button>
          <button
            type="button"
            className={mode === 'register' ? 'auth-tab active' : 'auth-tab'}
            onClick={() => {
              setMode('register');
              setError('');
            }}
          >
            Create Account
          </button>
        </div>

        {error && <div className="form-error">{error}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          {mode === 'register' && (
            <label>
              Full Name
              <div className="input-icon">
                <User size={16} />
                <input
                  type="text"
                  required
                  placeholder="Alfiya Khan"
                  value={form.full_name}
                  onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                />
              </div>
            </label>
          )}

          <label>
            Work Email
            <div className="input-icon">
              <Mail size={16} />
              <input
                type="email"
                required
                placeholder="you@company.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
          </label>

          <label>
            Password
            <div className="input-icon">
              <Lock size={16} />
              <input
                type="password"
                required
                minLength={6}
                placeholder="••••••••"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            </div>
          </label>

          <button type="submit" className="primary-btn auth-submit" disabled={submitting}>
            {submitting
              ? 'Please wait...'
              : mode === 'login'
              ? 'Sign In to Workspace'
              : 'Create Account'}
          </button>
        </form>

        <div className="demo-box">
          <span>Demo logins (Password: <code>Password@123</code>):</span>
          <div className="demo-btns">
            <button type="button" onClick={() => fillDemo('admin@company.com')}>
              Admin
            </button>
            <button type="button" onClick={() => fillDemo('hr@company.com')}>
              HR Manager
            </button>
            <button type="button" onClick={() => fillDemo('emp@company.com')}>
              Employee
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
