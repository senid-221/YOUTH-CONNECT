import { Router } from "express";
import { z } from "zod";
import { query } from "../config/db.js";
import { authenticate, authorizeRoles } from "../middleware/auth.js";

const router = Router();
router.use(authenticate);

router.get("/me", async (req, res, next) => {
  try {
    const userId = req.user.id;
    let stats = {};
    if (req.user.role === "youth") {
      const [applications, courses, mentorship] = await Promise.all([
        query("SELECT COUNT(*)::int AS total FROM applications WHERE user_id=$1", [userId]),
        query("SELECT COUNT(*)::int AS total FROM course_enrollments WHERE user_id=$1 AND status <> 'cancelled'", [userId]),
        query("SELECT COUNT(*)::int AS total FROM mentorship_requests WHERE youth_user_id=$1", [userId])
      ]);
      stats = { applications: applications.rows[0].total, courses: courses.rows[0].total, mentorshipRequests: mentorship.rows[0].total };
    } else if (req.user.role === "mentor") {
      const [requests, active] = await Promise.all([
        query("SELECT COUNT(*)::int AS total FROM mentorship_requests WHERE mentor_user_id=$1 AND status='pending'", [userId]),
        query("SELECT COUNT(*)::int AS total FROM mentorship_requests WHERE mentor_user_id=$1 AND status='accepted'", [userId])
      ]);
      stats = { pendingRequests: requests.rows[0].total, activeMentees: active.rows[0].total };
    } else if (req.user.role === "organization") {
      const [opportunities, applications] = await Promise.all([
        query("SELECT COUNT(*)::int AS total FROM opportunities WHERE created_by=$1", [userId]),
        query("SELECT COUNT(a.id)::int AS total FROM applications a JOIN opportunities o ON o.id=a.opportunity_id WHERE o.created_by=$1", [userId])
      ]);
      stats = { opportunities: opportunities.rows[0].total, applications: applications.rows[0].total };
    } else if (req.user.role === "admin") {
      const [users, pending, opportunities, courses] = await Promise.all([
        query("SELECT COUNT(*)::int AS total FROM users"),
        query("SELECT COUNT(*)::int AS total FROM users WHERE is_active=true AND role <> 'admin'"),
        query("SELECT COUNT(*)::int AS total FROM opportunities"),
        query("SELECT COUNT(*)::int AS total FROM courses")
      ]);
      stats = { users: users.rows[0].total, activeAccounts: pending.rows[0].total, opportunities: opportunities.rows[0].total, courses: courses.rows[0].total };
    }
    res.json({ user: req.user, stats });
  } catch (error) { next(error); }
});

router.get("/admin/users", authorizeRoles("admin"), async (req, res, next) => {
  try {
    const { rows } = await query("SELECT id,full_name,email,phone,role,is_verified,is_active,created_at FROM users ORDER BY created_at DESC LIMIT 100");
    res.json({ data: rows });
  } catch (error) { next(error); }
});

router.patch("/admin/users/:id/role", authorizeRoles("admin"), async (req, res, next) => {
  try {
    const parsed = z.object({ role: z.enum(["youth","mentor","organization","admin"]) }).safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid role" });
    if (req.params.id === req.user.id && parsed.data.role !== "admin") return res.status(400).json({ error: "You cannot remove your own admin role" });
    const { rows } = await query("UPDATE users SET role=$1,updated_at=NOW() WHERE id=$2 RETURNING id,full_name,email,role,is_active", [parsed.data.role, req.params.id]);
    if (!rows[0]) return res.status(404).json({ error: "User not found" });
    res.json({ user: rows[0] });
  } catch (error) { next(error); }
});

router.get("/mentor/requests", authorizeRoles("mentor"), async (req, res, next) => {
  try {
    const { rows } = await query("SELECT m.id,m.topic,m.message,m.status,m.created_at,u.full_name AS youth_name FROM mentorship_requests m JOIN users u ON u.id=m.youth_user_id WHERE m.mentor_user_id=$1 ORDER BY m.created_at DESC LIMIT 50", [req.user.id]);
    res.json({ data: rows });
  } catch (error) { next(error); }
});

router.patch("/mentor/requests/:id", authorizeRoles("mentor"), async (req, res, next) => {
  try {
    const parsed = z.object({ status: z.enum(["accepted","declined"]) }).safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Status must be accepted or declined" });
    const { rows } = await query("UPDATE mentorship_requests SET status=$1 WHERE id=$2 AND mentor_user_id=$3 AND status='pending' RETURNING id,status", [parsed.data.status, req.params.id, req.user.id]);
    if (!rows[0]) return res.status(404).json({ error: "Pending request not found" });
    res.json({ request: rows[0] });
  } catch (error) { next(error); }
});

router.get("/organization/opportunities", authorizeRoles("organization"), async (req, res, next) => {
  try {
    const { rows } = await query("SELECT id,title,opportunity_type,status,deadline,created_at FROM opportunities WHERE created_by=$1 ORDER BY created_at DESC LIMIT 50", [req.user.id]);
    res.json({ data: rows });
  } catch (error) { next(error); }
});

export default router;
