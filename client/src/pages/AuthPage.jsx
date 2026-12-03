import { useState } from 'react';
import { GraduationCap, CheckCircle2, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AuthPage() {
  const { login, register } = useAuth();
  const [mode, setMode] = useState('login');
  const [rememberEmail, setRememberEmail] = useState(() => Boolean(localStorage.getItem('prepcampus_saved_email')));
  const [form, setForm] = useState({
    name: '',
    email: localStorage.getItem('prepcampus_saved_email') || '',
    password: '',
    college: 'National Institute of Engineering',
    branch: 'CSE',
    graduationYear: 2027,
    cgpa: 8.2,
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (rememberEmail && form.email) {
        localStorage.setItem('prepcampus_saved_email', form.email.trim());
      } else {
        localStorage.removeItem('prepcampus_saved_email');
      }

      if (mode === 'login') {
        await login(form.email, form.password);
      } else {
        await register(form);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  async function loginDemo(email) {
    setError('');
    setSubmitting(true);
    try {
      await login(email, 'password123');
    } catch (err) {
      setError(err.response?.data?.message || 'Demo login failed.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-hero">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div className="brand-icon" style={{ width: 44, height: 44 }}>
            <GraduationCap size={24} />
          </div>
          <div>
            <div style={{ fontSize: '1.3rem', fontWeight: 700 }}>PrepCampus</div>
            <div style={{ fontSize: '0.85rem', color: '#cbd5e1' }}>
              MERN College Placement Preparation Platform
            </div>
          </div>
        </div>

        <div style={{ maxWidth: 480 }}>
          <span
            className="badge"
            style={{ background: 'rgba(255,255,255,0.14)', color: '#e0e7ff', marginBottom: 16 }}
          >
            <Sparkles size={14} /> Built for Campus Placements
          </span>
          <h1 style={{ fontSize: '2.35rem', lineHeight: 1.2, marginBottom: 16, fontWeight: 700 }}>
            Turn preparation into campus offers.
          </h1>
          <p style={{ color: '#cbd5e1', fontSize: '1rem', marginBottom: 28 }}>
            Track your DSA sheet, monitor company drive eligibility, prepare behavioral HR stories,
            and learn from seniors’ interview experiences—all in one place.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, fontSize: '0.93rem' }}>
            {[
              'Curated DSA Sheet with company tags & personal approach notes',
              'Live Campus Drive tracker with automatic CGPA & branch eligibility check',
              'Peer Interview Experience Hub with Q&A comments and upvotes',
              'STAR-method HR & Behavioral Prep workspace with saved drafts',
            ].map((item) => (
              <div key={item} style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#e2e8f0' }}>
                <CheckCircle2 size={18} color="#34d399" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div style={{ fontSize: '0.82rem', color: '#94a3b8' }}>
          MongoDB • Express.js • React • Node.js
        </div>
      </div>

      <div className="auth-panel">
        <div className="auth-box">
          <div style={{ marginBottom: 20 }}>
            <h2 style={{ fontSize: '1.45rem', fontWeight: 700 }}>
              {mode === 'login' ? 'Welcome back' : 'Create student account'}
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: 4 }}>
              {mode === 'login'
                ? 'Sign in to continue your placement preparation'
                : 'Set up your academic profile to check drive eligibility'}
            </p>
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
            {mode === 'register' && (
              <>
                <div className="field">
                  <label className="field-label">Full Name</label>
                  <input
                    className="input"
                    required
                    placeholder="e.g., Ananya Verma"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </div>

                <div className="grid-2" style={{ gap: 10 }}>
                  <div className="field">
                    <label className="field-label">Branch</label>
                    <select
                      className="select"
                      value={form.branch}
                      onChange={(e) => setForm({ ...form, branch: e.target.value })}
                    >
                      <option value="CSE">CSE</option>
                      <option value="IT">IT</option>
                      <option value="ECE">ECE</option>
                      <option value="EEE">EEE</option>
                      <option value="MECH">MECH</option>
                    </select>
                  </div>
                  <div className="field">
                    <label className="field-label">Current CGPA</label>
                    <input
                      className="input"
                      type="number"
                      step="0.01"
                      min="0"
                      max="10"
                      value={form.cgpa}
                      onChange={(e) => setForm({ ...form, cgpa: Number(e.target.value) })}
                    />
                  </div>
                </div>
              </>
            )}

            <div className="field">
              <label className="field-label" htmlFor="auth-email">
                College Email
              </label>
              <input
                id="auth-email"
                name="email"
                className="input"
                type="email"
                autoComplete="email"
                required
                placeholder="student@prepcampus.edu"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>

            <div className="field">
              <label className="field-label" htmlFor="auth-password">
                Password
              </label>
              <input
                id="auth-password"
                name="password"
                className="input"
                type="password"
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                required
                minLength={6}
                placeholder="Minimum 6 characters"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            </div>

            {mode === 'login' && (
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  fontSize: '0.84rem',
                  color: 'var(--text-secondary)',
                  cursor: 'pointer',
                }}
              >
                <input
                  type="checkbox"
                  checked={rememberEmail}
                  onChange={(e) => setRememberEmail(e.target.checked)}
                />
                Remember my email on this device
              </label>
            )}

            <button className="btn btn-primary" type="submit" disabled={submitting} style={{ marginTop: 4 }}>
              {submitting ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          {mode === 'login' && (
            <div
              style={{
                marginTop: 18,
                paddingTop: 16,
                borderTop: '1px solid var(--border-color)',
              }}
            >
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: 8 }}>
                Quick Demo Access (student account):
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  style={{ width: '100%' }}
                  disabled={submitting}
                  onClick={() => loginDemo('student@prepcampus.edu')}
                >
                  Try Demo Student
                </button>
              </div>
            </div>
          )}

          <div style={{ marginTop: 18, textAlign: 'center', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
            {mode === 'login' ? (
              <>
                New to PrepCampus?{' '}
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => {
                    setError('');
                    setMode('register');
                  }}
                >
                  Register here
                </button>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => {
                    setError('');
                    setMode('login');
                  }}
                >
                  Sign in
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
