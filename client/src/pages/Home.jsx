import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Home() {
  const { user } = useAuth();

  return (
    <div>
      {/* Hero section */}
      <section className="hero">
        <div className="container">
          <h1>Find the Help You Need.<br />Offer Help to Others.</h1>
          <p>
            CareCompassNow connects people with disabilities to caregivers, drivers,
            handy people, and community helpers — especially in rural areas where
            services are hardest to find.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link
              to="/listings"
              className="btn"
              style={{ background: 'white', color: 'var(--color-primary)' }}
            >
              Browse Listings
            </Link>
            {!user && (
              <Link
                to="/register"
                className="btn"
                style={{
                  background: 'rgba(255,255,255,0.15)',
                  color: 'white',
                  border: '1px solid rgba(255,255,255,0.5)',
                }}
              >
                Join Free
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="page">
        <h2 style={{ fontSize: '1.5rem', fontWeight: 700, textAlign: 'center', marginBottom: '0.5rem' }}>
          How It Works
        </h2>
        <p style={{ textAlign: 'center', color: 'var(--color-text-muted)', marginBottom: '2rem' }}>
          Simple, free, and built by someone who's been there.
        </p>

        <div className="listings-grid" style={{ maxWidth: 900, margin: '0 auto' }}>
          {[
            {
              step: '1',
              title: 'Create an account',
              desc: 'Sign up as someone seeking help, someone offering help, or both.',
            },
            {
              step: '2',
              title: 'Post or browse',
              desc: 'Post what you need or what you can offer. Filter by location and category.',
            },
            {
              step: '3',
              title: 'Connect and coordinate',
              desc: 'Message directly. Build trust through reviews. Get things done.',
            },
          ].map(({ step, title, desc }) => (
            <div key={step} className="card" style={{ textAlign: 'center' }}>
              <div style={{
                width: 48, height: 48,
                borderRadius: '50%',
                background: 'var(--color-primary-light)',
                color: 'var(--color-primary)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontWeight: 700, fontSize: '1.25rem',
                margin: '0 auto 1rem',
              }}>
                {step}
              </div>
              <h3 style={{ fontWeight: 700, marginBottom: '0.5rem' }}>{title}</h3>
              <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9375rem' }}>{desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
