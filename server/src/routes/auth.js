import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { query } from "../config/db.js";
import { authenticate } from "../middleware/auth.js";

const router = Router();
const registerSchema = z.object({
  fullName: z.string().trim().min(2).max(160),
  email: z.string().trim().email().max(255),
  password: z.string().min(10).max(72),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  preferredLanguage: z.enum(["rw", "en"]).default("rw")
});
const loginSchema = z.object({ email: z.string().trim().email(), password: z.string().min(1).max(72) });

function issueToken(user) {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) throw new Error("JWT_SECRET must be configured with at least 32 characters");
  return jwt.sign({ sub: user.id }, process.env.JWT_SECRET, { expiresIn: "7d", issuer: "youth-connect-api", audience: "youth-connect-web" });
}
function publicUser(user) {
  const { password_hash, ...safe } = user;
  return safe;
}

router.post("/register", async (req, res, next) => {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Please check your details", details: parsed.error.flatten().fieldErrors });
    const data = parsed.data;
    const passwordHash = await bcrypt.hash(data.password, 12);
    const { rows } = await query(
      "INSERT INTO users (full_name,email,phone,password_hash,preferred_language,role) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id,full_name,email,phone,role,preferred_language,is_verified,is_active,created_at",
      [data.fullName, data.email.toLowerCase(), data.phone || null, passwordHash, data.preferredLanguage, "youth"]
    );
    const user = rows[0];
    res.status(201).json({ user, token: issueToken(user) });
  } catch (error) {
    if (error.code === "23505") return res.status(409).json({ error: "An account with this email already exists" });
    next(error);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Enter a valid email and password" });
    const { email, password } = parsed.data;
    const { rows } = await query("SELECT id,full_name,email,phone,password_hash,role,preferred_language,is_verified,is_active,created_at FROM users WHERE email=$1 LIMIT 1", [email.toLowerCase()]);
    const user = rows[0];
    if (!user || !user.password_hash || !user.is_active || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ error: "Email or password is incorrect" });
    }
    res.json({ user: publicUser(user), token: issueToken(user) });
  } catch (error) { next(error); }
});

router.get("/me", authenticate, (req, res) => res.json({ user: req.user }));

router.post("/forgot-password", (_req, res) => {
  res.status(501).json({ error: "Password reset is not enabled yet. Configure a verified email provider before enabling this feature." });
});

export default router;
