import { Router } from "express";
import { z } from "zod";
import { query } from "../config/db.js";
import { authenticate } from "../middleware/auth.js";

const router = Router();
router.use(authenticate);

const profileSchema = z.object({
  fullName: z.string().trim().min(2).max(160),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  preferredLanguage: z.enum(["rw", "en"]),
  locationProvince: z.string().trim().max(100).optional().or(z.literal("")),
  locationDistrict: z.string().trim().max(100).optional().or(z.literal("")),
  locationSector: z.string().trim().max(100).optional().or(z.literal("")),
  bio: z.string().trim().max(1200).optional().or(z.literal("")),
  education: z.string().trim().max(500).optional().or(z.literal("")),
  skills: z.array(z.string().trim().min(1).max(60)).max(20).default([]),
  profilePhotoUrl: z.string().url().max(2000).refine(value => ["http:", "https:"].includes(new URL(value).protocol), "Photo URL must use HTTPS or HTTP").optional().or(z.literal(""))
});

router.get("/me", async (req, res, next) => {
  try {
    const { rows } = await query(
      "SELECT id,full_name,email,phone,role,preferred_language,location_province,location_district,location_sector,bio,education,skills,profile_photo_url,is_verified,created_at FROM users WHERE id=$1",
      [req.user.id]
    );
    if (!rows[0]) return res.status(404).json({ error: "Profile not found." });
    res.json({ profile: rows[0] });
  } catch (error) { next(error); }
});

router.patch("/me", async (req, res, next) => {
  try {
    const parsed = profileSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Please check your profile details.", details: parsed.error.flatten().fieldErrors });
    const v = parsed.data;
    const { rows } = await query(
      `UPDATE users SET full_name=$1,phone=$2,preferred_language=$3,location_province=$4,
       location_district=$5,location_sector=$6,bio=$7,education=$8,skills=$9,profile_photo_url=$10,updated_at=NOW()
       WHERE id=$11
       RETURNING id,full_name,email,phone,role,preferred_language,location_province,location_district,location_sector,bio,education,skills,profile_photo_url,is_verified,created_at`,
      [v.fullName,v.phone||null,v.preferredLanguage,v.locationProvince||null,v.locationDistrict||null,v.locationSector||null,v.bio||null,v.education||null,v.skills,v.profilePhotoUrl||null,req.user.id]
    );
    res.json({ profile: rows[0] });
  } catch (error) { next(error); }
});

export default router;
