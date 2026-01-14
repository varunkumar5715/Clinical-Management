const { Pool } = require('pg');

const pool = new Pool({
  user: 'postgres',          // replace with your PostgreSQL username
  host: 'localhost',
  database: 'clinicalmanagement', // your DB name
  password: 'Varun@123',  // 🔹 add this line
  port: 5432,
});

module.exports = pool;

// Test the connection
pool.connect()
  .then(client => {
    console.log("✅ Connected to PostgreSQL Database");
    client.release();
  })
  .catch(err => console.error("❌ Database connection error", err.stack));

module.exports = pool;
