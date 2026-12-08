import { Router } from "express";
import { query } from "../config/db.js";
import { authenticate, authorizeRoles } from "../middleware/auth.js";

const router=Router();
router.get("/me",authenticate,authorizeRoles("youth"),async(req,res,next)=>{
  try{
    const {rows}=await query("SELECT id,type,title,message,related_application_id,is_read,created_at FROM notifications WHERE user_id=$1 ORDER BY created_at DESC LIMIT 50",[req.user.id]);
    const unread=await query("SELECT COUNT(*)::int AS count FROM notifications WHERE user_id=$1 AND is_read=FALSE",[req.user.id]);
    res.json({data:rows,unreadCount:unread.rows[0].count});
  }catch(error){next(error);}
});
router.patch("/:id/read",authenticate,authorizeRoles("youth"),async(req,res,next)=>{
  try{
    const {rows}=await query("UPDATE notifications SET is_read=TRUE WHERE id=$1 AND user_id=$2 RETURNING id,is_read",[req.params.id,req.user.id]);
    if(!rows[0])return res.status(404).json({error:"Notification not found."});
    res.json({notification:rows[0]});
  }catch(error){next(error);}
});
router.patch("/read-all",authenticate,authorizeRoles("youth"),async(req,res,next)=>{
  try{
    await query("UPDATE notifications SET is_read=TRUE WHERE user_id=$1 AND is_read=FALSE",[req.user.id]);
    res.json({success:true});
  }catch(error){next(error);}
});
export default router;
