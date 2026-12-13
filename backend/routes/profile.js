cat > routes/profile.js <<'EOF'
import { Router } from "express";
import { body } from "express-validator";
import { pool } from "../config/db.js";
import { requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import {
  makeUploader,
  IMAGE,
  verifyUpload,
  relPath,
  removeFile,
  runUpload,
  MB,
} from "../utils/upload.js";

const router = Router();
const avatarUpload = makeUploader("profiles", IMAGE, 2 * MB).single("avatar");

const shape = (u) => ({
  id: u.id,
  full_name: u.full_name,
  email: u.email,
  phone: u.phone,
  country: u.country,
  role: u.role,
  language: u.language,
  profile_image: u.profile_image || null,
});

router.get("/", requireAuth, async (req, res, next) => {
  try {
    const result = await pool.query(
      "SELECT * FROM users WHERE id = $1",
      [req.user.id]
    );
    if (!result.rows[0]) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json(shape(result.rows[0]));
  } catch (e) {
    next(e);
  }
});

router.put(
  "/",
  requireAuth,
  body("full_name").trim().isLength({ min: 2, max: 120 })
    .withMessage("Full name is required"),
  body("phone").optional({ checkFalsy: true }).trim().isLength({ max: 40 }),
  body("country").optional({ checkFalsy: true }).trim().isLength({ max: 80 }),
  validate,
  async (req, res, next) => {
    try {
      const { full_name, phone, country } = req.body;

      await pool.query(
        "UPDATE users SET full_name = $1, phone = $2, country = $3 WHERE id = $4",
        [full_name, phone || null, country || null, req.user.id]
      );

      const result = await pool.query(
        "SELECT * FROM users WHERE id = $1",
        [req.user.id]
      );

      res.json(shape(result.rows[0]));
    } catch (e) {
      next(e);
    }
  }
);

router.post("/avatar", requireAuth, async (req, res, next) => {
  try {
    await runUpload(avatarUpload, req, res);

    if (!req.file) {
      return res.status(422).json({ message: "Choose a picture to upload" });
    }

    verifyUpload(req.file, { image: 2 * MB });

    const oldResult = await pool.query(
      "SELECT profile_image FROM users WHERE id = $1",
      [req.user.id]
    );

    const rel = relPath(req.file);

    await pool.query(
      "UPDATE users SET profile_image = $1 WHERE id = $2",
      [rel, req.user.id]
    );

    removeFile(oldResult.rows[0]?.profile_image);

    const result = await pool.query(
      "SELECT * FROM users WHERE id = $1",
      [req.user.id]
    );

    res.json(shape(result.rows[0]));
  } catch (e) {
    next(e);
  }
});

router.delete("/avatar", requireAuth, async (req, res, next) => {
  try {
    const oldResult = await pool.query(
      "SELECT profile_image FROM users WHERE id = $1",
      [req.user.id]
    );

    await pool.query(
      "UPDATE users SET profile_image = NULL WHERE id = $1",
      [req.user.id]
    );

    removeFile(oldResult.rows[0]?.profile_image);

    const result = await pool.query(
      "SELECT * FROM users WHERE id = $1",
      [req.user.id]
    );

    res.json(shape(result.rows[0]));
  } catch (e) {
    next(e);
  }
});

export default router;
EOF