import "dotenv/config";
import app from "./app.js";
import { pool } from "./config/db.js";
const port = Number(process.env.PORT || 4000);
const server = app.listen(port, () => console.log(`Youth Connect API running on http://localhost:${port}`));
const shutdown = async () => {
  server.close(async () => { if (pool) await pool.end(); process.exit(0); });
};
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);