import "dotenv/config";
import { readdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { pool } from "../src/config/db.js";

if (!pool) {
  console.error("DATABASE_URL is missing. Configure it in server/.env or your hosting environment.");
  process.exitCode = 1;
} else {
  const currentDir = dirname(fileURLToPath(import.meta.url));
  const sqlDir = join(currentDir, "..", "sql");
  const client = await pool.connect();

  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        filename TEXT PRIMARY KEY,
        applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);

    const files = (await readdir(sqlDir))
      .filter((file) => file.endsWith(".sql"))
      .sort();

    for (const filename of files) {
      const existing = await client.query(
        "SELECT 1 FROM schema_migrations WHERE filename = $1",
        [filename]
      );
      if (existing.rowCount) {
        console.log("Already applied:", filename);
        continue;
      }

      const sql = await readFile(join(sqlDir, filename), "utf8");
      try {
        await client.query("BEGIN");
        await client.query(sql);
        await client.query(
          "INSERT INTO schema_migrations (filename) VALUES ($1)",
          [filename]
        );
        await client.query("COMMIT");
        console.log("Applied:", filename);
      } catch (error) {
        await client.query("ROLLBACK");
        throw new Error(`Migration ${filename} failed: ${error.message}`);
      }
    }

    console.log("Database migrations are up to date.");
  } catch (error) {
    console.error(error);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}
