import { Link } from 'react-router-dom';

// Displays a single listing in the grid.
// Receives a full listing object from the API.
export default function ListingCard({ listing }) {
  const {
    id,
    title,
    description,
    listing_type,
    category_name,
    city,
    state,
    poster_name,
    budget_min,
    budget_max,
    is_volunteer,
  } = listing;

  const truncate = (str, n) => (str.length > n ? str.slice(0, n) + '...' : str);

  const budgetLabel = () => {
    if (is_volunteer) return 'Volunteer';
    if (budget_min && budget_max) return `$${budget_min}–$${budget_max}`;
    if (budget_min) return `From $${budget_min}`;
    return 'Pay negotiable';
  };

  return (
    <Link to={`/listings/${id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
      <div className="card" style={{ height: '100%', cursor: 'pointer' }}>
        {/* Header row: type badge + category */}
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
          <span className={`badge ${listing_type === 'request' ? 'badge-blue' : 'badge-green'}`}>
            {listing_type === 'request' ? 'Needs Help' : 'Offering Help'}
          </span>
          <span style={{ fontSize: '0.8125rem', color: 'var(--color-text-muted)' }}>
            {category_name}
          </span>
        </div>

        <h3 style={{ fontWeight: 700, marginBottom: '0.5rem', fontSize: '1rem' }}>
          {title}
        </h3>

        <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem', marginBottom: '0.75rem' }}>
          {truncate(description, 120)}
        </p>

        {/* Footer row: location + budget */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: '0.8125rem',
          borderTop: '1px solid var(--color-border)',
          paddingTop: '0.75rem',
          marginTop: 'auto',
        }}>
          <span style={{ color: 'var(--color-text-muted)' }}>
            {city && state ? `${city}, ${state}` : 'Location flexible'}
          </span>
          <span style={{ fontWeight: 600, color: 'var(--color-secondary)' }}>
            {budgetLabel()}
          </span>
        </div>

        <div style={{ fontSize: '0.8125rem', color: 'var(--color-text-muted)', marginTop: '0.5rem' }}>
          Posted by {poster_name}
        </div>
      </div>
    </Link>
  );
}
