import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { rateLimit } from "express-rate-limit";
import { query, pool } from "./config/db.js";
import authRoutes from "./routes/auth.js";
import dashboardRoutes from "./routes/dashboard.js";
import opportunityRoutes from "./routes/opportunities.js";
import notificationRoutes from "./routes/notifications.js";
import profileRoutes from "./routes/profile.js";
import recommendationRoutes from "./routes/recommendations.js";

const app = express();
app.use(helmet());
const allowedOrigins = [
  "http://localhost:5173",
  "https://youthconnectrwanda.vercel.app",
  ...(process.env.CLIENT_URL || "").split(",")
].map(origin => origin.trim()).filter(Boolean);
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error("Origin not allowed by CORS"));
  }
}));
app.use(express.json({ limit: "1mb" }));
app.use(morgan("dev"));
app.use("/api", rateLimit({ windowMs: 15 * 60 * 1000, limit: 150, standardHeaders: "draft-7", legacyHeaders: false }));
app.use("/api/v1/auth", rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: "draft-7", legacyHeaders: false }));
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/dashboard", dashboardRoutes);
app.use("/api/v1/notifications", notificationRoutes);
app.use("/api/v1/profile", profileRoutes);
app.use("/api/v1/recommendations", recommendationRoutes);
app.use("/api/v1", opportunityRoutes);

app.get("/api/health", async (_req, res) => {
  let database = "not_configured";
  if (pool) {
    try { await query("SELECT 1"); database = "connected"; }
    catch { database = "unavailable"; }
  }
  res.json({ status: "ok", service: "Youth Connect API", database, timestamp: new Date().toISOString() });
});
app.get("/api/v1/opportunities", async (req, res, next) => {
  try {
    if (!pool) return res.json({ data: [], message: "Database not configured yet." });
    const { rows } = await query("SELECT id, title, organization_name, description, opportunity_type, location, deadline, language FROM opportunities WHERE status = $1 AND (deadline IS NULL OR deadline >= CURRENT_DATE) AND ($2::text IS NULL OR opportunity_type = $2) ORDER BY created_at DESC LIMIT 50", ["published", req.query.type || null]);
    res.json({ data: rows });
  } catch (error) { next(error); }
});
app.get("/api/v1/courses", async (_req, res, next) => {
  try {
    if (!pool) return res.json({ data: [], message: "Database not configured yet." });
    const { rows } = await query("SELECT id, title, provider_name, description, category, delivery_mode, language FROM courses WHERE status = $1 ORDER BY created_at DESC LIMIT 50", ["published"]);
    res.json({ data: rows });
  } catch (error) { next(error); }
});
app.get("/api/v1/events", async (_req, res, next) => {
  try {
    if (!pool) return res.json({ data: [], message: "Database not configured yet." });
    const { rows } = await query("SELECT id, title, description, organizer_name, venue, starts_at, ends_at, registration_url FROM events WHERE status = $1 AND starts_at >= NOW() ORDER BY starts_at LIMIT 50", ["published"]);
    res.json({ data: rows });
  } catch (error) { next(error); }
});
app.use((_req, res) => res.status(404).json({ error: "Route not found" }));
app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ error: "Internal server error" });
});
export default app;
