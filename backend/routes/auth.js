import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import { body } from "express-validator";
import rateLimit from "express-rate-limit";
import { pool } from "../config/db.js";
import { validate } from "../middleware/validate.js";
import { requireAuth } from "../middleware/auth.js";
import { sendMail } from "../services/mailer.js";

const router = Router();
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 30, standardHeaders: true });

const sign = (u, remember) =>
  jwt.sign({ id: u.id, role: u.role, name: u.full_name }, process.env.JWT_SECRET, {
    expiresIn: remember ? "30d" : "1d",
  });

const publicUser = (u) => ({
  id: u.id, full_name: u.full_name, email: u.email, phone: u.phone,
  country: u.country, role: u.role, language: u.language, profile_image: u.profile_image || null,
});

const strongPassword = body("password")
  .isLength({ min: 8 }).withMessage("Password must be at least 8 characters")
  .matches(/[A-Za-z]/).withMessage("Password needs a letter")
  .matches(/\d/).withMessage("Password needs a number");

// Public registration ALWAYS creates role USER. A role field in the body is ignored.
router.post(
  "/register", authLimiter,
  body("full_name").trim().isLength({ min: 2, max: 120 }).withMessage("Full name is required"),
  body("email").isEmail().normalizeEmail().withMessage("Valid email required"),
  body("phone").optional({ checkFalsy: true }).isLength({ max: 40 }),
  body("country").optional({ checkFalsy: true }).isLength({ max: 80 }),
  strongPassword,
  body("confirm_password").custom((v, { req }) => v === req.body.password).withMessage("Passwords do not match"),
  body("accept_terms").equals("true").withMessage("You must accept the terms").toBoolean(false),
  validate,
  async (req, res, next) => {
    try {
      const { full_name, email, phone, country, password } = req.body;
      const [exists] = await pool.query("SELECT id FROM users WHERE email = ?", [email]);
      if (exists.length) return res.status(409).json({ message: "This email is already registered" });
      const hash = await bcrypt.hash(password, 12);
      const [r] = await pool.query(
        "INSERT INTO users (full_name,email,phone,country,password_hash,role) VALUES (?,?,?,?,?, 'USER')",
        [full_name, email, phone || null, country || null, hash]
      );
      res.status(201).json({ message: "Account created. You can now log in.", id: r.insertId });
    } catch (e) { next(e); }
  }
);

router.post(
  "/login", authLimiter,
  body("email").isEmail().normalizeEmail(),
  body("password").notEmpty(),
  validate,
  async (req, res, next) => {
    try {
      const { email, password, remember } = req.body;
      const [rows] = await pool.query("SELECT * FROM users WHERE email = ?", [email]);
      const user = rows[0];
      const ok = user && (await bcrypt.compare(password, user.password_hash));
      if (!ok) return res.status(401).json({ message: "Incorrect email or password" });
      res.json({ token: sign(user, !!remember), user: publicUser(user) });
    } catch (e) { next(e); }
  }
);

router.get("/me", requireAuth, async (req, res, next) => {
  try {
    const [rows] = await pool.query("SELECT * FROM users WHERE id = ?", [req.user.id]);
    if (!rows[0]) return res.status(404).json({ message: "User not found" });
    res.json(publicUser(rows[0]));
  } catch (e) { next(e); }
});

router.put("/me", requireAuth,
  body("full_name").trim().isLength({ min: 2, max: 120 }),
  body("phone").optional({ checkFalsy: true }).isLength({ max: 40 }),
  body("country").optional({ checkFalsy: true }).isLength({ max: 80 }),
  validate,
  async (req, res, next) => {
    try {
      const { full_name, phone, country, language } = req.body;
      await pool.query("UPDATE users SET full_name=?, phone=?, country=?, language=COALESCE(?,language) WHERE id=?",
        [full_name, phone || null, country || null, language || null, req.user.id]);
      res.json({ message: "Profile updated" });
    } catch (e) { next(e); }
  });

router.post("/forgot-password", authLimiter, body("email").isEmail().normalizeEmail(), validate,
  async (req, res, next) => {
    // Same response whether or not the email exists.
    const generic = { message: "If that email is registered, a reset link has been sent." };
    try {
      const [rows] = await pool.query("SELECT id FROM users WHERE email = ?", [req.body.email]);
      if (rows[0]) {
        const token = crypto.randomBytes(32).toString("hex");
        const hash = crypto.createHash("sha256").update(token).digest("hex");
        await pool.query(
          "INSERT INTO password_resets (user_id, token_hash, expires_at) VALUES (?,?, DATE_ADD(NOW(), INTERVAL 1 HOUR))",
          [rows[0].id, hash]
        );
        const link = `${process.env.FRONTEND_URL}/reset-password/${token}`;
        await sendMail({
          to: req.body.email, subject: "Reset your ALICIA TOURISM RWANDA password",
          text: `Open this link within 1 hour to reset your password: ${link}`,
        }).catch((e) => console.error("[mail]", e.message));
      }
      res.json(generic);
    } catch (e) { next(e); }
  });

router.post("/reset-password/:token", authLimiter,
  strongPassword,
  body("confirm_password").custom((v, { req }) => v === req.body.password).withMessage("Passwords do not match"),
  validate,
  async (req, res, next) => {
    try {
      const hash = crypto.createHash("sha256").update(req.params.token).digest("hex");
      const [rows] = await pool.query(
        "SELECT id, user_id FROM password_resets WHERE token_hash=? AND used=0 AND expires_at > NOW()", [hash]);
      if (!rows[0]) return res.status(400).json({ message: "This reset link is invalid or has expired" });
      const pw = await bcrypt.hash(req.body.password, 12);
      await pool.query("UPDATE users SET password_hash=? WHERE id=?", [pw, rows[0].user_id]);
      await pool.query("UPDATE password_resets SET used=1 WHERE user_id=?", [rows[0].user_id]);
      res.json({ message: "Password updated. You can now log in." });
    } catch (e) { next(e); }
  });

export default router;
