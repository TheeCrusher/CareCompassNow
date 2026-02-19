import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createListing } from '../api';

const CATEGORIES = [
  { id: 1, name: 'Personal Care' },
  { id: 2, name: 'Transportation' },
  { id: 3, name: 'Home Modification' },
  { id: 4, name: 'Equipment Repair' },
  { id: 5, name: 'Errands & Shopping' },
  { id: 6, name: 'Companionship' },
  { id: 7, name: 'Medical Support' },
  { id: 8, name: 'Tech Assistance' },
];

export default function CreateListing() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: '', description: '', category_id: '1',
    listing_type: 'request', city: '', state: '', zip_code: '',
    is_remote: false, budget_min: '', budget_max: '', is_volunteer: false,
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const listing = await createListing({
        ...form,
        category_id: parseInt(form.category_id),
        budget_min: form.budget_min ? parseFloat(form.budget_min) : null,
        budget_max: form.budget_max ? parseFloat(form.budget_max) : null,
      });
      // After creating, go to the listing's detail page
      navigate(`/listings/${listing.id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page" style={{ maxWidth: 640 }}>
      <h1 className="page-title">Post a Listing</h1>

      <form onSubmit={handleSubmit} className="card">
        {/* Request vs Offer */}
        <div className="form-group">
          <label>What are you posting?</label>
          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.25rem' }}>
            {[
              { value: 'request', label: 'I need help' },
              { value: 'offer',   label: 'I can help' },
            ].map(({ value, label }) => (
              <label
                key={value}
                style={{
                  display: 'flex', alignItems: 'center', gap: '0.5rem',
                  cursor: 'pointer', fontWeight: 'normal',
                }}
              >
                <input
                  type="radio" name="listing_type" value={value}
                  checked={form.listing_type === value} onChange={handleChange}
                />
                {label}
              </label>
            ))}
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="category_id">Category</label>
          <select id="category_id" name="category_id" value={form.category_id} onChange={handleChange}>
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="title">Title</label>
          <input
            id="title" name="title" value={form.title} onChange={handleChange} required
            placeholder="e.g. Need a ride to dialysis on Thursdays"
          />
        </div>

        <div className="form-group">
          <label htmlFor="description">Description</label>
          <textarea
            id="description" name="description" value={form.description} onChange={handleChange}
            required rows={5}
            placeholder="Describe what you need or what you can offer. The more detail, the better."
          />
        </div>

        {/* Location */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
          <div className="form-group">
            <label htmlFor="city">City</label>
            <input id="city" name="city" value={form.city} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label htmlFor="state">State</label>
            <input
              id="state" name="state" maxLength={2}
              placeholder="TX" value={form.state} onChange={handleChange}
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="zip_code">ZIP Code</label>
          <input id="zip_code" name="zip_code" value={form.zip_code} onChange={handleChange} />
        </div>

        <div className="form-group" style={{ flexDirection: 'row', alignItems: 'center', gap: '0.5rem' }}>
          <input
            type="checkbox" id="is_remote" name="is_remote"
            checked={form.is_remote} onChange={handleChange}
            style={{ width: 'auto' }}
          />
          <label htmlFor="is_remote" style={{ fontWeight: 'normal', marginBottom: 0 }}>
            Can be done remotely / no specific location needed
          </label>
        </div>

        <div className="form-group" style={{ flexDirection: 'row', alignItems: 'center', gap: '0.5rem' }}>
          <input
            type="checkbox" id="is_volunteer" name="is_volunteer"
            checked={form.is_volunteer} onChange={handleChange}
            style={{ width: 'auto' }}
          />
          <label htmlFor="is_volunteer" style={{ fontWeight: 'normal', marginBottom: 0 }}>
            This is a volunteer offer (no payment expected)
          </label>
        </div>

        {/* Budget — hidden when volunteer */}
        {!form.is_volunteer && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div className="form-group">
              <label htmlFor="budget_min">Budget Min ($)</label>
              <input
                id="budget_min" name="budget_min" type="number" min="0" step="0.01"
                value={form.budget_min} onChange={handleChange} placeholder="0.00"
              />
            </div>
            <div className="form-group">
              <label htmlFor="budget_max">Budget Max ($)</label>
              <input
                id="budget_max" name="budget_max" type="number" min="0" step="0.01"
                value={form.budget_max} onChange={handleChange} placeholder="0.00"
              />
            </div>
          </div>
        )}

        {error && <p className="error-message">{error}</p>}

        <button
          type="submit"
          className="btn btn-primary"
          style={{ width: '100%' }}
          disabled={loading}
        >
          {loading ? 'Posting...' : 'Post Listing'}
        </button>
      </form>
    </div>
  );
}
