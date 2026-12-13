import { Router } from "express";
import crypto from "crypto";
import { body } from "express-validator";
import { pool } from "../config/db.js";
import { requireAuth, requireAdmin, optionalAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";

const router = Router();
const STATUSES = ["Pending", "Under Review", "Approved", "Rejected", "Completed"];
const SERVICES = ["Hotel accommodation", "National park visits", "Lake tours", "Wildlife experiences",
  "Cultural tourism", "Guided tours", "Nature exploration", "Other tourism services"];

const newRef = () => "ATR-" + new Date().getFullYear() + "-" + crypto.randomBytes(3).toString("hex").toUpperCase();

router.post("/", optionalAuth,
  body("full_name").trim().isLength({ min: 2, max: 120 }),
  body("email").isEmail().normalizeEmail(),
  body("service_type").isIn(SERVICES).withMessage("Choose a valid service type"),
  body("visitors").isInt({ min: 1, max: 200 }),
  body("destination_id").optional({ checkFalsy: true }).isInt(),
  body("preferred_date").optional({ checkFalsy: true }).isISO8601(),
  body("duration_days").optional({ checkFalsy: true }).isInt({ min: 1, max: 90 }),
  validate,
  async (req, res, next) => {
    try {
      const b = req.body; const reference = newRef();
      await pool.query(
        `INSERT INTO applications (reference,user_id,full_name,email,phone,nationality,country_of_residence,destination_id,
          service_type,visitors,preferred_date,duration_days,accommodation,special_requests)
         VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
        [reference, req.user?.id || null, b.full_name, b.email, b.phone || null, b.nationality || null,
          b.country_of_residence || null, b.destination_id || null, b.service_type, b.visitors,
          b.preferred_date || null, b.duration_days || null, b.accommodation || null, b.special_requests || null]);
      res.status(201).json({ reference, message: "Application received. This is a request, not a confirmed booking." });
    } catch (e) { next(e); }
  });

router.get("/mine", requireAuth, async (req, res, next) => {
  try {
    const [r] = await pool.query(
      `SELECT a.*, d.name AS destination_name FROM applications a
       LEFT JOIN destinations d ON d.id = a.destination_id WHERE a.user_id = ? ORDER BY a.created_at DESC`, [req.user.id]);
    res.json(r);
  } catch (e) { next(e); }
});

// Track by reference + email (no login needed)
router.get("/track/:reference", async (req, res, next) => {
  try {
    const [r] = await pool.query("SELECT reference,status,service_type,created_at,updated_at FROM applications WHERE reference=? AND email=?",
      [req.params.reference, String(req.query.email || "").toLowerCase()]);
    if (!r[0]) return res.status(404).json({ message: "No application found" });
    res.json(r[0]);
  } catch (e) { next(e); }
});

router.get("/", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const status = req.query.status;
    const [r] = await pool.query(
      `SELECT a.*, d.name AS destination_name FROM applications a LEFT JOIN destinations d ON d.id=a.destination_id
       ${status ? "WHERE a.status = ?" : ""} ORDER BY a.created_at DESC LIMIT 500`, status ? [status] : []);
    res.json(r);
  } catch (e) { next(e); }
});

router.patch("/:id/status", requireAuth, requireAdmin,
  body("status").isIn(STATUSES), validate,
  async (req, res, next) => {
    try { await pool.query("UPDATE applications SET status=? WHERE id=?", [req.body.status, req.params.id]); res.json({ message: "Status updated" }); }
    catch (e) { next(e); }
  });

export default router;
