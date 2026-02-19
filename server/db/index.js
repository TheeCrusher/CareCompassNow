const { Pool } = require('pg');

// A "pool" maintains multiple reusable database connections.
// This is more efficient than opening a brand new connection for every query —
// especially important when multiple users hit the API simultaneously.
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  // In production (e.g. on Render or Railway), most hosted Postgres requires SSL.
  // In local development we leave it off to keep setup simple.
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
});

pool.on('error', (err) => {
  console.error('Unexpected database error:', err);
  process.exit(-1);
});

module.exports = {
  // Shorthand for running a single query: db.query('SELECT ...', [params])
  query: (text, params) => pool.query(text, params),
  // Used when you need a single connection for a transaction
  getClient: () => pool.connect(),
};
