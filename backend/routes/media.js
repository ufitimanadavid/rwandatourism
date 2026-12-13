import { Router } from "express";
import { body } from "express-validator";
import { pool } from "../config/db.js";
import { requireAuth, requireAdmin } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { makeUploader, IMAGE, VIDEO, DOC, verifyUpload, relPath, removeFile, runUpload, MB } from "../utils/upload.js";

const router = Router();
export const MEDIA_CATEGORIES = ["hotels", "lakes", "national-parks", "forests", "nature-attractions", "culture", "tourism-activities"];
const CAPS = { image: 8 * MB, video: 60 * MB, file: 10 * MB };
const upload = makeUploader("media", [...IMAGE, ...VIDEO, ...DOC], 60 * MB).single("file");
const cat = body("category").isIn(MEDIA_CATEGORIES).withMessage("Choose a valid category");
const title = body("title").trim().isLength({ min: 2, max: 160 }).withMessage("Title is required (2-160 characters)");
const desc = body("description").optional({ checkFalsy: true }).trim().isLength({ max: 2000 });
const url = (r) => ({ ...r, url: "/uploads/" + r.file_path, is_published: !!r.is_published });

// PUBLIC: only published items
router.get("/", async (req, res, next) => {
  try {
    const where = ["is_published = 1"]; const args = [];
    if (MEDIA_CATEGORIES.includes(req.query.category)) { where.push("category = ?"); args.push(req.query.category); }
    if (["image", "video", "file"].includes(req.query.kind)) { where.push("kind = ?"); args.push(req.query.kind); }
    const [rows] = await pool.query(`SELECT id,title,description,category,file_path,mime_type,kind,created_at FROM media WHERE ${where.join(" AND ")} ORDER BY created_at DESC LIMIT 200`, args);
    res.json(rows.map(url));
  } catch (e) { next(e); }
});

// ADMIN ONLY below
router.get("/all", requireAuth, requireAdmin, async (_req, res, next) => {
  try { const [r] = await pool.query("SELECT * FROM media ORDER BY created_at DESC LIMIT 500"); res.json(r.map(url)); } catch (e) { next(e); }
});

router.post("/", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    await runUpload(upload, req, res);                       // multer first (multipart), then validate text fields
    if (!req.file) return res.status(422).json({ message: "Choose a file to upload" });
    const t = String(req.body.title || "").trim(); const c = req.body.category;
    if (t.length < 2 || t.length > 160) { removeFile(relPath(req.file)); return res.status(422).json({ message: "Title is required (2-160 characters)" }); }
    if (!MEDIA_CATEGORIES.includes(c)) { removeFile(relPath(req.file)); return res.status(422).json({ message: "Choose a valid category" }); }
    const kind = verifyUpload(req.file, CAPS);
    const pub = req.body.is_published === "true" || req.body.is_published === "1" ? 1 : 0;
    const [r] = await pool.query(
      "INSERT INTO media (title,description,category,file_path,mime_type,kind,size_bytes,is_published,uploaded_by) VALUES (?,?,?,?,?,?,?,?,?)",
      [t, String(req.body.description || "").slice(0, 2000) || null, c, relPath(req.file), req.file.mimetype, kind, req.file.size, pub, req.user.id]);
    const [row] = await pool.query("SELECT * FROM media WHERE id=?", [r.insertId]);
    res.status(201).json(url(row[0]));
  } catch (e) { next(e); }
});

router.put("/:id", requireAuth, requireAdmin, title, cat, desc, validate, async (req, res, next) => {
  try {
    const pub = req.body.is_published === true || req.body.is_published === "true" || req.body.is_published === 1 ? 1 : 0;
    const [r] = await pool.query("UPDATE media SET title=?, description=?, category=?, is_published=? WHERE id=?",
      [req.body.title, req.body.description || null, req.body.category, pub, req.params.id]);
    if (!r.affectedRows) return res.status(404).json({ message: "Media not found" });
    const [row] = await pool.query("SELECT * FROM media WHERE id=?", [req.params.id]); res.json(url(row[0]));
  } catch (e) { next(e); }
});

router.delete("/:id", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const [row] = await pool.query("SELECT file_path FROM media WHERE id=?", [req.params.id]);
    if (!row[0]) return res.status(404).json({ message: "Media not found" });
    await pool.query("DELETE FROM media WHERE id=?", [req.params.id]);
    removeFile(row[0].file_path);
    res.json({ message: "Deleted" });
  } catch (e) { next(e); }
});

export default router;
