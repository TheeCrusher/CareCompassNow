import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// The role selector is the most important UX decision on this form.
// We use styled radio buttons so it reads like a clear question, not a dropdown.
const ROLES = [
  { value: 'seeker',   label: 'I need help',     desc: 'Looking for services, care, or assistance' },
  { value: 'provider', label: 'I can help',       desc: 'Available to provide services or assistance' },
  { value: 'both',     label: 'Both',             desc: 'I need help AND can offer it to others' },
];

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    full_name: '', email: '', password: '',
    role: 'seeker', city: '', state: '', zip_code: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(form);
      navigate('/listings');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card card">
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '0.25rem' }}>
          Create your account
        </h1>
        <p style={{ color: 'var(--color-text-muted)', marginBottom: '1.5rem' }}>
          Already have one? <Link to="/login">Log in</Link>
        </p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="full_name">Full Name</label>
            <input
              id="full_name" name="full_name"
              value={form.full_name} onChange={handleChange} required
            />
          </div>

          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email" name="email" type="email"
              autoComplete="email" value={form.email} onChange={handleChange} required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password (8+ characters)</label>
            <input
              id="password" name="password" type="password"
              value={form.password} onChange={handleChange} required minLength={8}
            />
          </div>

          {/* Role selector */}
          <div className="form-group">
            <label>I am...</label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.25rem' }}>
              {ROLES.map(({ value, label, desc }) => (
                <label
                  key={value}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '0.75rem',
                    padding: '0.75rem',
                    border: `2px solid ${form.role === value ? 'var(--color-primary)' : 'var(--color-border)'}`,
                    borderRadius: 'var(--radius)',
                    cursor: 'pointer',
                    background: form.role === value ? 'var(--color-primary-light)' : 'transparent',
                    transition: 'all 0.15s',
                  }}
                >
                  <input
                    type="radio" name="role" value={value}
                    checked={form.role === value} onChange={handleChange}
                    style={{ marginTop: '0.125rem' }}
                  />
                  <div>
                    <div style={{ fontWeight: 600 }}>{label}</div>
                    <div style={{ fontSize: '0.8125rem', color: 'var(--color-text-muted)' }}>{desc}</div>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Location fields */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div className="form-group">
              <label htmlFor="city">City</label>
              <input id="city" name="city" value={form.city} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label htmlFor="state">State</label>
              <input
                id="state" name="state" maxLength={2}
                placeholder="e.g. TX" value={form.state} onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="zip_code">ZIP Code</label>
            <input id="zip_code" name="zip_code" value={form.zip_code} onChange={handleChange} />
          </div>

          {error && <p className="error-message">{error}</p>}

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '0.5rem' }}
            disabled={loading}
          >
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>
      </div>
    </div>
  );
}
