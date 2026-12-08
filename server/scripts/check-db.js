import "dotenv/config";
import { pool } from "../src/config/db.js";

if (!pool) {
  console.error("DATABASE_URL is missing. Configure it in server/.env or your hosting environment.");
  process.exitCode = 1;
} else {
  try {
    const result = await pool.query(`
      SELECT current_database() AS database,
             current_user AS role,
             current_setting('server_version') AS postgres_version
    `);
    const tables = await pool.query(`
      SELECT table_name
      FROM information_schema.tables
      WHERE table_schema = 'public' AND table_type = 'BASE TABLE'
      ORDER BY table_name
    `);
    console.log(JSON.stringify({
      connected: true,
      ...result.rows[0],
      tables: tables.rows.map((row) => row.table_name)
    }, null, 2));
  } catch (error) {
    console.error("Database connection check failed:", error.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}
