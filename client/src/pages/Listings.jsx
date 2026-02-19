import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { fetchListings } from '../api';
import ListingCard from '../components/ListingCard';
import { useAuth } from '../context/AuthContext';

// These IDs must match the order they were inserted in the migration seed.
// Category 1 = Personal Care, 2 = Transportation, etc.
const CATEGORIES = [
  { id: '',  name: 'All Categories' },
  { id: '1', name: 'Personal Care' },
  { id: '2', name: 'Transportation' },
  { id: '3', name: 'Home Modification' },
  { id: '4', name: 'Equipment Repair' },
  { id: '5', name: 'Errands & Shopping' },
  { id: '6', name: 'Companionship' },
  { id: '7', name: 'Medical Support' },
  { id: '8', name: 'Tech Assistance' },
];

export default function Listings() {
  const { user } = useAuth();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({ category_id: '', type: '', status: 'open' });

  // Re-fetch whenever filters change
  useEffect(() => {
    const params = {};
    if (filters.category_id) params.category_id = filters.category_id;
    if (filters.type) params.type = filters.type;
    params.status = filters.status;

    setLoading(true);
    fetchListings(params)
      .then(setListings)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [filters]);

  const handleFilter = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });

  return (
    <div className="page">
      {/* Header row */}
      <div style={{
        display: 'flex', justifyContent: 'space-between',
        alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem',
      }}>
        <h1 className="page-title" style={{ marginBottom: 0 }}>Browse Listings</h1>
        {user && (
          <Link to="/listings/new" className="btn btn-primary">+ Post a Listing</Link>
        )}
      </div>

      {/* Filter bar */}
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        <select name="category_id" value={filters.category_id} onChange={handleFilter} style={{ minWidth: 160 }}>
          {CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>

        <select name="type" value={filters.type} onChange={handleFilter} style={{ minWidth: 140 }}>
          <option value="">All Types</option>
          <option value="request">Seeking Help</option>
          <option value="offer">Offering Help</option>
        </select>
      </div>

      {/* Results */}
      {error && <p className="error-message">{error}</p>}

      {loading ? (
        <p style={{ color: 'var(--color-text-muted)' }}>Loading listings...</p>
      ) : listings.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '3rem 0', color: 'var(--color-text-muted)' }}>
          <p style={{ marginBottom: '1rem' }}>No listings found.</p>
          {user && <Link to="/listings/new" className="btn btn-primary">Be the first to post</Link>}
        </div>
      ) : (
        <div className="listings-grid">
          {listings.map((listing) => (
            <ListingCard key={listing.id} listing={listing} />
          ))}
        </div>
      )}
    </div>
  );
}
