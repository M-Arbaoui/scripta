require('dotenv').config()
const { Pool } = require('pg')

const pool = new Pool({ connectionString: process.env.DATABASE_URL })

async function query(text, params) {
  const client = await pool.connect()
  try {
    const result = await client.query(text, params)
    return result.rows
  } finally {
    client.release()
  }
}

async function initDB() {
  const client = await pool.connect()
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS admins (
        id            SERIAL PRIMARY KEY,
        email         VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        created_at    TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS books (
        id           SERIAL PRIMARY KEY,
        title        VARCHAR(255) NOT NULL,
        author       VARCHAR(255) NOT NULL,
        year         INTEGER,
        genre        VARCHAR(100),
        pages        INTEGER,
        isbn         VARCHAR(30),
        description  TEXT,
        cover_url    VARCHAR(1000),
        pdf_data     BYTEA,
        pdf_name     VARCHAR(255),
        external_url VARCHAR(1000),
        gutenberg_id INTEGER,
        views        INTEGER DEFAULT 0,
        featured     BOOLEAN DEFAULT FALSE,
        published    BOOLEAN DEFAULT FALSE,
        created_at   TIMESTAMPTZ DEFAULT NOW(),
        updated_at   TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS reading_progress (
        id           SERIAL PRIMARY KEY,
        session_id   VARCHAR(64) NOT NULL,
        book_id      INTEGER NOT NULL REFERENCES books(id) ON DELETE CASCADE,
        current_page INTEGER NOT NULL DEFAULT 1,
        total_pages  INTEGER,
        updated_at   TIMESTAMPTZ DEFAULT NOW(),
        UNIQUE(session_id, book_id)
      );

      CREATE TABLE IF NOT EXISTS book_requests (
        id         SERIAL PRIMARY KEY,
        title      VARCHAR(255) NOT NULL,
        author     VARCHAR(255),
        isbn       VARCHAR(30),
        email      VARCHAR(255),
        note       TEXT,
        status     VARCHAR(20) DEFAULT 'pending',
        created_at TIMESTAMPTZ DEFAULT NOW()
      );

      ALTER TABLE books ADD COLUMN IF NOT EXISTS external_url VARCHAR(1000);
      ALTER TABLE books ADD COLUMN IF NOT EXISTS gutenberg_id INTEGER;

      CREATE INDEX IF NOT EXISTS idx_books_published ON books(published, created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_books_genre ON books(genre) WHERE published = TRUE;
    `)

    const existing = await client.query('SELECT id FROM admins LIMIT 1')
    if (existing.rows.length === 0) {
      const bcrypt = require('bcryptjs')
      const email = process.env.ADMIN_EMAIL || 'admin@scripta.local'
      const password = process.env.ADMIN_PASSWORD || 'changeme123'
      const hash = await bcrypt.hash(password, 12)
      await client.query('INSERT INTO admins (email, password_hash) VALUES ($1, $2)', [email, hash])
      console.log('✅ Admin created:', email)
    }
    console.log('✅ DB ready')
  } finally {
    client.release()
  }
}

async function checkConnection() {
  try { await query('SELECT 1'); return true } catch { return false }
}

module.exports = { query, pool, initDB, checkConnection }
