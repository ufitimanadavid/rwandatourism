import { Router } from "express";
import { body } from "express-validator";
import rateLimit from "express-rate-limit";
import { pool } from "../config/db.js";
import { requireAuth, requireAdmin } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { sendMail } from "../services/mailer.js";

const router = Router();
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 10 });

router.get("/info", async (_req, res, next) => {
  try {
    const [rows] = await pool.query("SELECT setting_key, setting_value FROM website_settings");
    res.json(Object.fromEntries(rows.map((r) => [r.setting_key, r.setting_value])));
  } catch (e) { next(e); }
});

router.post("/", limiter,
  body("full_name").trim().isLength({ min: 2, max: 120 }),
  body("email").isEmail().normalizeEmail(),
  body("subject").trim().isLength({ min: 2, max: 160 }),
  body("message").trim().isLength({ min: 5, max: 5000 }),
  validate,
  async (req, res, next) => {
    try {
      const { full_name, email, phone, subject, message } = req.body;
      await pool.query("INSERT INTO contact_messages (full_name,email,phone,subject,message) VALUES (?,?,?,?,?)",
        [full_name, email, phone || null, subject, message]);
      const [s] = await pool.query("SELECT setting_value FROM website_settings WHERE setting_key='contact_email'");
      const to = s[0]?.setting_value;
      if (to) sendMail({ to, subject: `[Website] ${subject}`, text: `${full_name} <${email}>\n\n${message}` }).catch(() => {});
      res.status(201).json({ message: "Thank you. Your message has been sent." });
    } catch (e) { next(e); }
  });

router.get("/messages", requireAuth, requireAdmin, async (_req, res, next) => {
  try { const [r] = await pool.query("SELECT * FROM contact_messages ORDER BY created_at DESC LIMIT 500"); res.json(r); }
  catch (e) { next(e); }
});

export default router;
