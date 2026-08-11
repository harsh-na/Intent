const { Pool } = require('pg');
const config = require('../config');

// Determine SSL configurations. Supabase connections usually require SSL in production/remote setup.
const sslConfig = config.NODE_ENV === 'production' || (config.DATABASE_URL && !config.DATABASE_URL.includes('localhost'))
  ? { rejectUnauthorized: false }
  : false;

const pool = new Pool({
  connectionString: config.DATABASE_URL,
  ssl: sslConfig,
});

pool.on('connect', () => {
  // Connection succeeded
});

pool.on('error', (err) => {
  console.error('Unexpected error on idle pg client', err);
});

module.exports = {
  query: (text, params) => pool.query(text, params),
  pool,
};
