import { Router } from "express";
import { z } from "zod";
import { query } from "../config/db.js";
import { authenticate, authorizeRoles } from "../middleware/auth.js";

const router = Router();
const opportunitySchema = z.object({
  title: z.string().trim().min(5).max(220),
  organizationName: z.string().trim().min(2).max(180),
  description: z.string().trim().min(30).max(10000),
  opportunityType: z.enum(["job","internship","scholarship","grant","training","volunteer","other"]),
  location: z.string().trim().max(180).optional().or(z.literal("")),
  applicationUrl: z.string().url().refine(value => ["http:","https:"].includes(new URL(value).protocol), "Use an http or https URL").max(2000).optional().or(z.literal("")),
  deadline: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().or(z.literal("")),
  language: z.enum(["rw","en"]).default("rw")
});

router.post("/organization/opportunities", authenticate, authorizeRoles("organization"), async (req,res,next) => {
  try {
    const parsed = opportunitySchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error:"Please check the required opportunity details.", details:parsed.error.flatten() });
    const v=parsed.data;
    const { rows }=await query(
      "INSERT INTO opportunities (title,organization_name,description,opportunity_type,location,application_url,deadline,language,status,created_by) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,'pending_review',$9) RETURNING id,title,opportunity_type,status,deadline,created_at",
      [v.title,v.organizationName,v.description,v.opportunityType,v.location||null,v.applicationUrl||null,v.deadline||null,v.language,req.user.id]
    );
    res.status(201).json({ opportunity:rows[0], message:"Submitted for administrator review." });
  } catch(error){next(error);}
});

router.get("/organization/opportunities", authenticate, authorizeRoles("organization"), async(req,res,next)=>{
  try {
    const {rows}=await query("SELECT o.id,o.title,o.opportunity_type,o.status,o.deadline,o.created_at,COUNT(a.id)::int AS applications FROM opportunities o LEFT JOIN applications a ON a.opportunity_id=o.id WHERE o.created_by=$1 GROUP BY o.id ORDER BY o.created_at DESC LIMIT 100",[req.user.id]);
    res.json({data:rows});
  }catch(error){next(error);}
});

router.get("/admin/opportunities/pending", authenticate, authorizeRoles("admin"), async(req,res,next)=>{
  try{
    const {rows}=await query("SELECT o.id,o.title,o.organization_name,o.description,o.opportunity_type,o.location,o.application_url,o.deadline,o.language,o.created_at,u.full_name AS submitted_by,u.email AS submitter_email FROM opportunities o LEFT JOIN users u ON u.id=o.created_by WHERE o.status='pending_review' ORDER BY o.created_at ASC LIMIT 100");
    res.json({data:rows});
  }catch(error){next(error);}
});

router.patch("/admin/opportunities/:id/review", authenticate, authorizeRoles("admin"), async(req,res,next)=>{
  try{
    const parsed=z.object({decision:z.enum(["published","rejected"]),reviewNote:z.string().trim().max(1000).optional()}).safeParse(req.body);
    if(!parsed.success)return res.status(400).json({error:"Choose approve or reject."});
    const {rows}=await query("UPDATE opportunities SET status=$1,updated_at=NOW() WHERE id=$2 AND status='pending_review' RETURNING id,title,status",[parsed.data.decision,req.params.id]);
    if(!rows[0])return res.status(404).json({error:"Pending opportunity not found."});
    res.json({opportunity:rows[0]});
  }catch(error){next(error);}
});

router.post("/applications", authenticate, authorizeRoles("youth"), async(req,res,next)=>{
  try{
    const parsed=z.object({opportunityId:z.string().uuid(),coverMessage:z.string().trim().max(3000).optional()}).safeParse(req.body);
    if(!parsed.success)return res.status(400).json({error:"Invalid application details."});
    const exists=await query("SELECT id FROM opportunities WHERE id=$1 AND status='published' AND (deadline IS NULL OR deadline>=CURRENT_DATE)",[parsed.data.opportunityId]);
    if(!exists.rows[0])return res.status(404).json({error:"This opportunity is not open for applications."});
    const {rows}=await query("INSERT INTO applications(user_id,opportunity_id,cover_message) VALUES($1,$2,$3) ON CONFLICT(user_id,opportunity_id) DO NOTHING RETURNING id,status,created_at",[req.user.id,parsed.data.opportunityId,parsed.data.coverMessage||null]);
    if(!rows[0])return res.status(409).json({error:"You have already applied for this opportunity."});
    res.status(201).json({application:rows[0]});
  }catch(error){next(error);}
});


router.get("/organization/applications", authenticate, authorizeRoles("organization"), async(req,res,next)=>{
  try{
    const {rows}=await query(
      "SELECT a.id,a.status,a.cover_message,a.created_at,a.updated_at,o.id AS opportunity_id,o.title AS opportunity_title,u.id AS applicant_id,u.full_name AS applicant_name,u.email AS applicant_email,u.phone AS applicant_phone,u.location_district,u.location_sector FROM applications a JOIN opportunities o ON o.id=a.opportunity_id JOIN users u ON u.id=a.user_id WHERE o.created_by=$1 ORDER BY a.created_at DESC LIMIT 250",
      [req.user.id]
    );
    res.json({data:rows});
  }catch(error){next(error);}
});

router.patch("/organization/applications/:id/status", authenticate, authorizeRoles("organization"), async(req,res,next)=>{
  try{
    const parsed=z.object({status:z.enum(["reviewing","accepted","rejected"])}).safeParse(req.body);
    if(!parsed.success)return res.status(400).json({error:"Choose reviewing, accepted or rejected."});
    const client=await (await import("../config/db.js")).pool.connect();
    try{
      await client.query("BEGIN");
      const {rows}=await client.query(
        "UPDATE applications a SET status=$1,updated_at=NOW() FROM opportunities o WHERE a.id=$2 AND a.opportunity_id=o.id AND o.created_by=$3 AND a.status IN ('submitted','reviewing') RETURNING a.id,a.user_id,a.status,a.updated_at,o.title AS opportunity_title,o.language",
        [parsed.data.status,req.params.id,req.user.id]
      );
      if(!rows[0]){await client.query("ROLLBACK");return res.status(404).json({error:"Application not found, not owned by your organization, or already finalized."});}
      const a=rows[0], rw=a.language==="rw";
      const statusLabel=({reviewing:rw?"iri gusuzumwa":"is being reviewed",accepted:rw?"yemewe":"was accepted",rejected:rw?"yanze":"was not accepted"})[a.status];
      const title=rw?"Amakuru ku busabe bwawe":"Application update";
      const message=rw?`Ubusabe bwawe kuri "${a.opportunity_title}" ${statusLabel}.`:`Your application for "${a.opportunity_title}" ${statusLabel}.`;
      await client.query("INSERT INTO notifications(user_id,type,title,message,related_application_id) VALUES($1,'application_status',$2,$3,$4)",[a.user_id,title,message,a.id]);
      await client.query("COMMIT");
      res.json({application:{id:a.id,status:a.status,updated_at:a.updated_at}});
    }catch(error){await client.query("ROLLBACK");throw error;}
    finally{client.release();}
  }catch(error){next(error);}
});

router.get("/applications/me", authenticate, authorizeRoles("youth"), async(req,res,next)=>{
  try{
    const {rows}=await query("SELECT a.id,a.status,a.created_at,o.id AS opportunity_id,o.title,o.organization_name,o.opportunity_type FROM applications a JOIN opportunities o ON o.id=a.opportunity_id WHERE a.user_id=$1 ORDER BY a.created_at DESC LIMIT 100",[req.user.id]);
    res.json({data:rows});
  }catch(error){next(error);}
});

export default router;
