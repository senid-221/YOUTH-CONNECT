import { Router } from "express";
import { query } from "../config/db.js";
import { authenticate, authorizeRoles } from "../middleware/auth.js";

const router = Router();

function words(value) {
  return String(value || "").toLowerCase().normalize("NFKD")
    .replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter(word => word.length > 2);
}

function overlapScore(profileTerms, opportunityText) {
  if (!profileTerms.length) return null;
  const haystack = new Set(words(opportunityText));
  const matched = [...new Set(profileTerms)].filter(term => haystack.has(term));
  return { score: Math.min(1, matched.length / Math.max(1, new Set(profileTerms).size)), matched };
}

router.get("/me", authenticate, authorizeRoles("youth"), async (req, res, next) => {
  try {
    const profileResult = await query(
      "SELECT skills, education, preferred_language, location_province, location_district, location_sector FROM users WHERE id=$1",
      [req.user.id]
    );
    const profile = profileResult.rows[0];
    if (!profile) return res.status(404).json({ error: "Profile not found." });

    const { rows } = await query(
      "SELECT o.id,o.title,o.organization_name,o.description,o.opportunity_type,o.location,o.deadline,o.language FROM opportunities o WHERE o.status='published' AND (o.deadline IS NULL OR o.deadline>=CURRENT_DATE) AND NOT EXISTS (SELECT 1 FROM applications a WHERE a.opportunity_id=o.id AND a.user_id=$1) ORDER BY o.created_at DESC LIMIT 100",
      [req.user.id]
    );

    const skills = (profile.skills || []).flatMap(words);
    const education = words(profile.education);
    const locationTerms = [profile.location_sector, profile.location_district, profile.location_province].filter(Boolean).map(v => String(v).toLowerCase());
    const ranked = rows.map(opportunity => {
      const content = [opportunity.title, opportunity.description, opportunity.opportunity_type].join(" ");
      const skillMatch = overlapScore(skills, content);
      const educationMatch = overlapScore(education, content);
      const locationText = String(opportunity.location || "").toLowerCase();
      const locationMatch = locationTerms.length ? locationTerms.some(term => locationText.includes(term) || term.includes(locationText) && locationText.length > 2) : null;
      const languageMatch = profile.preferred_language ? opportunity.language === profile.preferred_language : null;

      const criteria = [];
      if (skillMatch) criteria.push({ weight: 60, score: skillMatch.score, reason: skillMatch.matched.length ? "skills" : null });
      if (educationMatch) criteria.push({ weight: 15, score: educationMatch.score, reason: educationMatch.matched.length ? "education" : null });
      if (locationMatch !== null) criteria.push({ weight: 20, score: locationMatch ? 1 : 0, reason: locationMatch ? "location" : null });
      if (languageMatch !== null) criteria.push({ weight: 5, score: languageMatch ? 1 : 0, reason: languageMatch ? "language" : null });
      const totalWeight = criteria.reduce((sum, item) => sum + item.weight, 0);
      const score = totalWeight ? Math.round(criteria.reduce((sum, item) => sum + item.weight * item.score, 0) / totalWeight * 100) : 0;
      const reasons = [];
      if (skillMatch?.matched.length) reasons.push("skills");
      if (educationMatch?.matched.length) reasons.push("education");
      if (locationMatch) reasons.push("location");
      if (languageMatch) reasons.push("language");
      return { ...opportunity, match_score: score, match_reasons: reasons };
    }).sort((a, b) => b.match_score - a.match_score);

    res.json({ data: ranked, profile_ready: Boolean(skills.length || education.length || locationTerms.length), message: "Recommendations are ranked using profile skills, education, location and language." });
  } catch (error) { next(error); }
});

export default router;
