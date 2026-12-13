import { Router } from "express";
import { body } from "express-validator";
import { pool } from "../config/db.js";
import { requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { makeUploader, IMAGE, verifyUpload, relPath, removeFile, runUpload, MB } from "../utils/upload.js";

const router = Router();
const avatarUpload = makeUploader("profiles", IMAGE, 2 * MB).single("avatar");
const shape = (u) => ({ id: u.id, full_name: u.full_name, email: u.email, phone: u.phone, country: u.country,
  role: u.role, language: u.language, profile_image: u.profile_image || null });

// Every route works ONLY on req.user.id (from the JWT), so nobody can edit another person's profile.
router.get("/", requireAuth, async (req, res, next) => {
  try { const [r] = await pool.query("SELECT * FROM users WHERE id=?", [req.user.id]); res.json(shape(r[0])); } catch (e) { next(e); }
});

router.put("/", requireAuth,
  body("full_name").trim().isLength({ min: 2, max: 120 }).withMessage("Full name is required"),
  body("phone").optional({ checkFalsy: true }).trim().isLength({ max: 40 }),
  body("country").optional({ checkFalsy: true }).trim().isLength({ max: 80 }),
  validate,
  async (req, res, next) => {
    try {
      const { full_name, phone, country } = req.body;
      await pool.query("UPDATE users SET full_name=?, phone=?, country=? WHERE id=?", [full_name, phone || null, country || null, req.user.id]);
      const [r] = await pool.query("SELECT * FROM users WHERE id=?", [req.user.id]); res.json(shape(r[0]));
    } catch (e) { next(e); }
  });

router.post("/avatar", requireAuth, async (req, res, next) => {
  try {
    await runUpload(avatarUpload, req, res);
    if (!req.file) return res.status(422).json({ message: "Choose a picture to upload" });
    verifyUpload(req.file, { image: 2 * MB });
    const [old] = await pool.query("SELECT profile_image FROM users WHERE id=?", [req.user.id]);
    const rel = relPath(req.file);
    await pool.query("UPDATE users SET profile_image=? WHERE id=?", [rel, req.user.id]);
    removeFile(old[0]?.profile_image);
    const [r] = await pool.query("SELECT * FROM users WHERE id=?", [req.user.id]); res.json(shape(r[0]));
  } catch (e) { next(e); }
});

router.delete("/avatar", requireAuth, async (req, res, next) => {
  try {
    const [old] = await pool.query("SELECT profile_image FROM users WHERE id=?", [req.user.id]);
    await pool.query("UPDATE users SET profile_image=NULL WHERE id=?", [req.user.id]);
    removeFile(old[0]?.profile_image);
    const [r] = await pool.query("SELECT * FROM users WHERE id=?", [req.user.id]); res.json(shape(r[0]));
  } catch (e) { next(e); }
});

export default router;
