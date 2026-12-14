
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

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
});

const sign = (user, remember) => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured");
  }

  return jwt.sign(
    {
      id: user.id,
      role: user.role,
      name: user.full_name,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: remember ? "30d" : "1d",
    }
  );
};

const publicUser = (user) => ({
  id: user.id,
  full_name: user.full_name,
  email: user.email,
  phone: user.phone,
  country: user.country,
  role: user.role,
  language: user.language,
  profile_image: user.profile_image || null,
});

const strongPassword = body("password")
  .isLength({ min: 8 })
  .withMessage("Password must be at least 8 characters")
  .matches(/[A-Za-z]/)
  .withMessage("Password needs a letter")
  .matches(/\d/)
  .withMessage("Password needs a number");

// REGISTER
router.post(
  "/register",
  authLimiter,
  body("full_name")
    .trim()
    .isLength({ min: 2, max: 120 })
    .withMessage("Full name is required"),
  body("email")
    .isEmail()
    .normalizeEmail()
    .withMessage("Valid email required"),
  body("phone").optional({ checkFalsy: true }).isLength({ max: 40 }),
  body("country").optional({ checkFalsy: true }).isLength({ max: 80 }),
  strongPassword,
  body("confirm_password")
    .custom((value, { req }) => value === req.body.password)
    .withMessage("Passwords do not match"),
  body("accept_terms")
    .equals("true")
    .withMessage("You must accept the terms")
    .toBoolean(false),
  validate,
  async (req, res, next) => {
    try {
      const { full_name, email, phone, country, password } = req.body;

      const normalizedEmail = email.trim().toLowerCase();

      const exists = await pool.query(
        "SELECT id FROM users WHERE LOWER(email) = $1",
        [normalizedEmail]
      );

      if (exists.rows.length > 0) {
        return res.status(409).json({
          message: "This email is already registered",
        });
      }

      const passwordHash = await bcrypt.hash(password, 12);

      const result = await pool.query(
        `INSERT INTO users
          (full_name, email, phone, country, password_hash, role)
         VALUES ($1, $2, $3, $4, $5, 'USER')
         RETURNING id, full_name, email, role`,
        [
          full_name,
          normalizedEmail,
          phone || null,
          country || null,
          passwordHash,
        ]
      );

      console.log("[AUTH REGISTER]", {
        success: true,
        userCreated: Boolean(result.rows[0]),
      });

      return res.status(201).json({
        message: "Account created. You can now log in.",
        id: result.rows[0].id,
      });
    } catch (error) {
      if (error.code === "23505") {
        return res.status(409).json({
          message: "This email is already registered",
        });
      }

      next(error);
    }
  }
);

// LOGIN
router.post(
  "/login",
  authLimiter,
  body("email").isEmail().normalizeEmail(),
  body("password").notEmpty(),
  validate,
  async (req, res, next) => {
    try {
      const { email, password, remember } = req.body;

      const normalizedEmail = email.trim().toLowerCase();

      const result = await pool.query(
        `SELECT * FROM users
         WHERE LOWER(email) = $1
         LIMIT 1`,
        [normalizedEmail]
      );

      const user = result.rows[0];

      if (!user) {
        console.log("[AUTH LOGIN]", {
          userFound: false,
        });

        return res.status(401).json({
          message: "Incorrect email or password",
        });
      }

      if (!user.password_hash) {
        console.log("[AUTH LOGIN]", {
          userFound: true,
          hasPasswordHash: false,
        });

        return res.status(401).json({
          message: "Incorrect email or password",
        });
      }

      const passwordMatches = await bcrypt.compare(
        password,
        user.password_hash
      );

      console.log("[AUTH LOGIN]", {
        userFound: true,
        hasPasswordHash: true,
        passwordMatches,
        role: user.role,
      });

      if (!passwordMatches) {
        return res.status(401).json({
          message: "Incorrect email or password",
        });
      }

      const token = sign(user, remember === true || remember === "true");

      return res.json({
        message: "Login successful",
        token,
        user: publicUser(user),
      });
    } catch (error) {
      next(error);
    }
  }
);

// GET CURRENT USER
router.get("/me", requireAuth, async (req, res, next) => {
  try {
    const result = await pool.query(
      "SELECT * FROM users WHERE id = $1",
      [req.user.id]
    );

    if (!result.rows[0]) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    return res.json(publicUser(result.rows[0]));
  } catch (error) {
    next(error);
  }
});

// UPDATE PROFILE
router.put(
  "/me",
  requireAuth,
  body("full_name").trim().isLength({ min: 2, max: 120 }),
  body("phone").optional({ checkFalsy: true }).isLength({ max: 40 }),
  body("country").optional({ checkFalsy: true }).isLength({ max: 80 }),
  validate,
  async (req, res, next) => {
    try {
      const { full_name, phone, country, language } = req.body;

      await pool.query(
        `UPDATE users
         SET full_name = $1,
             phone = $2,
             country = $3,
             language = COALESCE($4, language)
         WHERE id = $5`,
        [
          full_name,
          phone || null,
          country || null,
          language || null,
          req.user.id,
        ]
      );

      return res.json({
        message: "Profile updated",
      });
    } catch (error) {
      next(error);
    }
  }
);

// FORGOT PASSWORD
router.post(
  "/forgot-password",
  authLimiter,
  body("email").isEmail().normalizeEmail(),
  validate,
  async (req, res, next) => {
    const generic = {
      message: "If that email is registered, a reset link has been sent.",
    };

    try {
      const result = await pool.query(
        "SELECT id FROM users WHERE LOWER(email) = $1",
        [req.body.email.trim().toLowerCase()]
      );

      if (result.rows[0]) {
        const token = crypto.randomBytes(32).toString("hex");

        const tokenHash = crypto
          .createHash("sha256")
          .update(token)
          .digest("hex");

        await pool.query(
          `INSERT INTO password_resets
            (user_id, token_hash, expires_at)
           VALUES ($1, $2, NOW() + INTERVAL '1 hour')`,
          [result.rows[0].id, tokenHash]
        );

        const link = `${process.env.FRONTEND_URL}/reset-password/${token}`;

        await sendMail({
          to: req.body.email,
          subject: "Reset your ALICIA TOURISM RWANDA password",
          text: `Open this link within 1 hour to reset your password: ${link}`,
        }).catch((error) => {
          console.error("[MAIL ERROR]", error.message);
        });
      }

      return res.json(generic);
    } catch (error) {
      next(error);
    }
  }
);

// RESET PASSWORD
router.post(
  "/reset-password/:token",
  authLimiter,
  strongPassword,
  body("confirm_password")
    .custom((value, { req }) => value === req.body.password)
    .withMessage("Passwords do not match"),
  validate,
  async (req, res, next) => {
    try {
      const tokenHash = crypto
        .createHash("sha256")
        .update(req.params.token)
        .digest("hex");

      const result = await pool.query(
        `SELECT id, user_id
         FROM password_resets
         WHERE token_hash = $1
           AND used = FALSE
           AND expires_at > NOW()`,
        [tokenHash]
      );

      if (!result.rows[0]) {
        return res.status(400).json({
          message: "This reset link is invalid or has expired",
        });
      }

      const reset = result.rows[0];
      const passwordHash = await bcrypt.hash(req.body.password, 12);

      await pool.query(
        "UPDATE users SET password_hash = $1 WHERE id = $2",
        [passwordHash, reset.user_id]
      );

      await pool.query(
        "UPDATE password_resets SET used = TRUE WHERE user_id = $1",
        [reset.user_id]
      );

      return res.json({
        message: "Password updated. You can now log in.",
      });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
