import { Router } from "express";
import { body } from "express-validator";
import { pool } from "../config/db.js";
import { requireAuth, requireAdmin } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";

const router = Router();

router.get("/categories", async (_req, res, next) => {
  try { const [r] = await pool.query("SELECT * FROM destination_categories ORDER BY name"); res.json(r); }
  catch (e) { next(e); }
});

router.get("/", async (req, res, next) => {
  try {
    const { q, category } = req.query;
    const where = ["d.is_published = 1"]; const args = [];
    if (q) { where.push("(d.name LIKE ? OR d.description LIKE ? OR d.district LIKE ?)"); args.push(`%${q}%`, `%${q}%`, `%${q}%`); }
    if (category) { where.push("c.slug = ?"); args.push(category); }
    const [rows] = await pool.query(
      `SELECT d.*, c.slug AS category_slug, c.name AS category_name
       FROM destinations d JOIN destination_categories c ON c.id = d.category_id
       WHERE ${where.join(" AND ")} ORDER BY d.views DESC, d.name`, args);
    res.json(rows);
  } catch (e) { next(e); }
});

router.get("/:slug", async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT d.*, c.slug AS category_slug, c.name AS category_name
       FROM destinations d JOIN destination_categories c ON c.id = d.category_id
       WHERE d.slug = ? AND d.is_published = 1`, [req.params.slug]);
    if (!rows[0]) return res.status(404).json({ message: "Destination not found" });
    await pool.query("UPDATE destinations SET views = views + 1 WHERE id = ?", [rows[0].id]);
    res.json(rows[0]);
  } catch (e) { next(e); }
});

const rules = [
  body("name").trim().notEmpty(),
  body("slug").trim().matches(/^[a-z0-9-]+$/).withMessage("Slug: lowercase letters, numbers, hyphens"),
  body("category_id").isInt(),
  body("latitude").optional({ checkFalsy: true }).isFloat({ min: -90, max: 90 }),
  body("longitude").optional({ checkFalsy: true }).isFloat({ min: -180, max: 180 }),
  validate,
];
const cols = (b) => [b.name, b.slug, b.category_id, b.province || null, b.district || null,
  b.description || null, b.latitude || null, b.longitude || null, b.image_url || null,
  b.is_published === false || b.is_published === 0 ? 0 : 1];

router.post("/", requireAuth, requireAdmin, rules, async (req, res, next) => {
  try {
    const [r] = await pool.query(
      `INSERT INTO destinations (name,slug,category_id,province,district,description,latitude,longitude,image_url,is_published)
       VALUES (?,?,?,?,?,?,?,?,?,?)`, cols(req.body));
    res.status(201).json({ id: r.insertId });
  } catch (e) { next(e); }
});

router.put("/:id", requireAuth, requireAdmin, rules, async (req, res, next) => {
  try {
    await pool.query(
      `UPDATE destinations SET name=?,slug=?,category_id=?,province=?,district=?,description=?,latitude=?,longitude=?,image_url=?,is_published=? WHERE id=?`,
      [...cols(req.body), req.params.id]);
    res.json({ message: "Updated" });
  } catch (e) { next(e); }
});

router.delete("/:id", requireAuth, requireAdmin, async (req, res, next) => {
  try { await pool.query("DELETE FROM destinations WHERE id=?", [req.params.id]); res.json({ message: "Deleted" }); }
  catch (e) { next(e); }
});

export default router;
