import { Router } from "express";
import { body } from "express-validator";
import { pool } from "../config/db.js";
import { requireAuth, requireAdmin } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";

const router = Router();
router.use(requireAuth, requireAdmin);

router.get("/stats", async (_req, res, next) => {
  try {
    const q = async (sql) => {
      const result = await pool.query(sql);
      return Number(result.rows[0].c);
    };

    res.json({
      users: await q("SELECT COUNT(*) AS c FROM users"),
      destinations: await q("SELECT COUNT(*) AS c FROM destinations"),
      applications: await q("SELECT COUNT(*) AS c FROM applications"),
      pending: await q("SELECT COUNT(*) AS c FROM applications WHERE status = 'Pending'"),
      approved: await q("SELECT COUNT(*) AS c FROM applications WHERE status = 'Approved'"),
      messages: await q("SELECT COUNT(*) AS c FROM contact_messages"),
    });
  } catch (e) {
    next(e);
  }
});

router.get("/users", async (_req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT id, full_name, email, phone, country, role, created_at
       FROM users
       ORDER BY created_at DESC
       LIMIT 500`
    );

    res.json(result.rows);
  } catch (e) {
    next(e);
  }
});

router.put(
  "/settings",
  body("settings").isObject(),
  validate,
  async (req, res, next) => {
    try {
      for (const [k, v] of Object.entries(req.body.settings)) {
        await pool.query(
          `INSERT INTO website_settings (setting_key, setting_value)
           VALUES ($1, $2)
           ON CONFLICT (setting_key)
           DO UPDATE SET setting_value = EXCLUDED.setting_value`,
          [k, String(v)]
        );
      }

      res.json({ message: "Settings saved" });
    } catch (e) {
      next(e);
    }
  }
);

export default router;
