import pg from 'pg';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure .env.local from project root is loaded (where Neon CLI writes DATABASE_URL)
const rootEnvLocal = path.resolve(__dirname, '../../../.env.local');
const rootEnv = path.resolve(__dirname, '../../../.env');
const backendEnv = path.resolve(__dirname, '../../.env');

if (fs.existsSync(rootEnvLocal)) dotenv.config({ path: rootEnvLocal });
if (fs.existsSync(rootEnv)) dotenv.config({ path: rootEnv });
if (fs.existsSync(backendEnv)) dotenv.config({ path: backendEnv });
dotenv.config();

let connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  console.warn('⚠️ No DATABASE_URL found. Please ensure Neon PostgreSQL is configured.');
} else {
  // Cleanly remove channel_binding for standard node-postgres compatibility
  try {
    const parsedUrl = new URL(connectionString);
    parsedUrl.searchParams.delete('channel_binding');
    connectionString = parsedUrl.toString();
  } catch (e) {
    // ignore
  }
  console.log('🌿 Connecting to Neon PostgreSQL...');
}

// Neon connection pool setup
const pool = new pg.Pool({
  connectionString,
  ssl: { rejectUnauthorized: false },
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 30000,
  keepAlive: true,
  keepAliveInitialDelayMillis: 10000
});

pool.on('error', (err) => {
  // Non-fatal error on idle client (e.g. Neon idle connection closing)
  console.warn('ℹ️ Neon idle client notice:', err?.message || err);
});

// Converts '?' parameter placeholders to PostgreSQL '$1, $2, $3...'
export function toPgSql(sql) {
  let count = 1;
  return sql.replace(/\?/g, () => `$${count++}`);
}

export const db = {
  get: async (sql, params = []) => {
    const res = await pool.query(toPgSql(sql), params);
    return res.rows[0];
  },

  all: async (sql, params = []) => {
    const res = await pool.query(toPgSql(sql), params);
    return res.rows || [];
  },

  run: async (sql, params = []) => {
    const res = await pool.query(toPgSql(sql), params);
    return {
      changes: res.rowCount,
      rows: res.rows
    };
  },

  exec: async (sql) => {
    await pool.query(sql);
  },

  // Atomic transaction runner for order placement & stock deduction
  transaction: async (callback) => {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const tx = {
        get: async (sql, params = []) => {
          const res = await client.query(toPgSql(sql), params);
          return res.rows[0];
        },
        all: async (sql, params = []) => {
          const res = await client.query(toPgSql(sql), params);
          return res.rows || [];
        },
        run: async (sql, params = []) => {
          const res = await client.query(toPgSql(sql), params);
          return {
            changes: res.rowCount,
            rows: res.rows
          };
        },
        exec: async (sql) => {
          await client.query(sql);
        }
      };

      const result = await callback(tx);
      await client.query('COMMIT');
      return result;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  },

  pool
};

export default db;
