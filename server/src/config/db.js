import pg from "pg";
import "dotenv/config";
const { Pool } = pg;
export const pool = process.env.DATABASE_URL ? new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000
}) : null;
export async function query(text, params = []) {
  if (!pool) throw new Error("Database is not configured. Set DATABASE_URL in server/.env.");
  return pool.query(text, params);
}