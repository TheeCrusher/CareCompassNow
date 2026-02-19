import { useAuth } from '../context/AuthContext';

// Starter profile page — shows the current user's info.
// Profile editing, your posted listings, and inbox will be added next.
export default function Profile() {
  const { user, logout } = useAuth();

  const roleLabel = {
    seeker: 'Seeking Help',
    provider: 'Providing Help',
    both: 'Seeker & Provider',
  }[user.role] || user.role;

  return (
    <div className="page" style={{ maxWidth: 640 }}>
      <h1 className="page-title">Your Profile</h1>

      <div className="card" style={{ marginBottom: '1rem' }}>
        <div style={{ marginBottom: '1rem' }}>
          <div style={{ fontWeight: 700, fontSize: '1.25rem' }}>{user.full_name}</div>
          <div style={{ color: 'var(--color-text-muted)' }}>{user.email}</div>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <span className="badge badge-blue">{roleLabel}</span>
          {user.city && user.state && (
            <span className="badge badge-green">{user.city}, {user.state}</span>
          )}
        </div>
      </div>

      <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9375rem', marginBottom: '1.5rem' }}>
        Profile editing, your posted listings, and your message inbox are coming soon.
      </p>

      <button className="btn btn-ghost" onClick={logout}>
        Log Out
      </button>
    </div>
  );
}
