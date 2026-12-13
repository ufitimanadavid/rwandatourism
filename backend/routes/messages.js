import { Router } from "express";
import path from "path";
import { pool } from "../config/db.js";
import { requireAuth, requireAdmin } from "../middleware/auth.js";
import { makeUploader, IMAGE, VIDEO, verifyUpload, relPath, removeFile, runUpload, UPLOAD_ROOT, MB } from "../utils/upload.js";

const router = Router();
const CAPS = { image: 5 * MB, video: 25 * MB };
const upload = makeUploader("messages", [...IMAGE, ...VIDEO], 25 * MB, 3).array("attachments", 3);
router.use(requireAuth);

async function thread(userId) {
  const [msgs] = await pool.query(
    `SELECT m.id, m.sender_id, m.body, m.read_at, m.created_at, u.full_name AS sender_name, u.profile_image AS sender_image, u.role AS sender_role
     FROM messages m JOIN users u ON u.id = m.sender_id WHERE m.conversation_user_id = ? ORDER BY m.id ASC LIMIT 500`, [userId]);
  if (!msgs.length) return [];
  const [atts] = await pool.query(
    "SELECT id, message_id, original_name, mime_type, kind FROM message_attachments WHERE message_id IN (?)", [msgs.map((m) => m.id)]);
  return msgs.map((m) => ({ ...m, attachments: atts.filter((a) => a.message_id === m.id) }));
}

// Create message + attachments for a conversation. Files are validated first; on any failure all are deleted.
async function post(req, res, conversationUserId) {
  await runUpload(upload, req, res);
  const files = req.files || [];
  const text = String(req.body.body || "").trim();
  const discard = () => files.forEach((f) => removeFile(relPath(f)));
  if (!text && !files.length) return res.status(422).json({ message: "Write a message or attach a file" });
  if (text.length > 4000) { discard(); return res.status(422).json({ message: "Message is too long (max 4000 characters)" }); }
  try { files.forEach((f) => verifyUpload(f, CAPS)); } catch (e) { discard(); throw e; }
  const [r] = await pool.query("INSERT INTO messages (conversation_user_id, sender_id, body) VALUES (?,?,?)", [conversationUserId, req.user.id, text || null]);
  for (const f of files) {
    await pool.query("INSERT INTO message_attachments (message_id,file_path,original_name,mime_type,kind,size_bytes) VALUES (?,?,?,?,?,?)",
      [r.insertId, relPath(f), String(f.originalname).slice(0, 200), f.mimetype, f.mimetype.startsWith("video") ? "video" : "image", f.size]);
  }
  res.status(201).json({ id: r.insertId });
}

// ---------- registered USER: only their own conversation ----------
const usersOnly = (req, res, next) => (req.user.role === "ADMIN" ? res.status(403).json({ message: "Administrators use the admin inbox" }) : next());

router.get("/", usersOnly, async (req, res, next) => {
  try {
    await pool.query("UPDATE messages SET read_at = NOW() WHERE conversation_user_id = ? AND sender_id <> ? AND read_at IS NULL", [req.user.id, req.user.id]);
    res.json(await thread(req.user.id));
  } catch (e) { next(e); }
});
router.post("/", usersOnly, async (req, res, next) => { try { await post(req, res, req.user.id); } catch (e) { next(e); } });

router.get("/unread-count", async (req, res, next) => {
  try {
    const [r] = req.user.role === "ADMIN"
      ? await pool.query("SELECT COUNT(*) c FROM messages WHERE sender_id = conversation_user_id AND read_at IS NULL")
      : await pool.query("SELECT COUNT(*) c FROM messages WHERE conversation_user_id = ? AND sender_id <> ? AND read_at IS NULL", [req.user.id, req.user.id]);
    res.json({ unread: r[0].c });
  } catch (e) { next(e); }
});

// ---------- ADMIN inbox ----------
router.get("/admin/conversations", requireAdmin, async (_req, res, next) => {
  try {
    const [r] = await pool.query(
      `SELECT u.id, u.full_name, u.email, u.profile_image,
        (SELECT body FROM messages WHERE conversation_user_id = u.id ORDER BY id DESC LIMIT 1) AS last_body,
        (SELECT COUNT(*) FROM message_attachments a JOIN messages mm ON mm.id = a.message_id WHERE mm.id = (SELECT MAX(id) FROM messages WHERE conversation_user_id = u.id)) AS last_attachments,
        (SELECT MAX(created_at) FROM messages WHERE conversation_user_id = u.id) AS last_at,
        (SELECT COUNT(*) FROM messages WHERE conversation_user_id = u.id AND sender_id = u.id AND read_at IS NULL) AS unread
       FROM users u WHERE u.role = 'USER' AND EXISTS (SELECT 1 FROM messages WHERE conversation_user_id = u.id)
       ORDER BY last_at DESC`);
    res.json(r);
  } catch (e) { next(e); }
});

async function targetUser(req, res) {
  const [u] = await pool.query("SELECT id, full_name, email, profile_image FROM users WHERE id = ? AND role = 'USER'", [req.params.userId]);
  if (!u[0]) { res.status(404).json({ message: "User not found" }); return null; }
  return u[0];
}
router.get("/admin/conversations/:userId", requireAdmin, async (req, res, next) => {
  try {
    const u = await targetUser(req, res); if (!u) return;
    await pool.query("UPDATE messages SET read_at = NOW() WHERE conversation_user_id = ? AND sender_id = ? AND read_at IS NULL", [u.id, u.id]);
    res.json({ user: u, messages: await thread(u.id) });
  } catch (e) { next(e); }
});
router.post("/admin/conversations/:userId", requireAdmin, async (req, res, next) => {
  try { const u = await targetUser(req, res); if (!u) return; await post(req, res, u.id); } catch (e) { next(e); }
});
// Admin: list registered users so they can START a conversation
router.get("/admin/users", requireAdmin, async (_req, res, next) => {
  try { const [r] = await pool.query("SELECT id, full_name, email, profile_image FROM users WHERE role='USER' ORDER BY full_name LIMIT 500"); res.json(r); } catch (e) { next(e); }
});

// ---------- private attachment download (owner or admin only) ----------
router.get("/attachment/:id", async (req, res, next) => {
  try {
    const [r] = await pool.query(
      `SELECT a.file_path, a.mime_type, m.conversation_user_id FROM message_attachments a JOIN messages m ON m.id = a.message_id WHERE a.id = ?`, [req.params.id]);
    const a = r[0];
    if (!a || (req.user.role !== "ADMIN" && a.conversation_user_id !== req.user.id)) return res.status(404).json({ message: "Not found" });
    const abs = path.resolve(UPLOAD_ROOT, a.file_path);
    if (!abs.startsWith(UPLOAD_ROOT + path.sep)) return res.status(404).json({ message: "Not found" });
    res.set({ "Content-Type": a.mime_type, "X-Content-Type-Options": "nosniff", "Cache-Control": "private, max-age=3600" });
    res.sendFile(abs);
  } catch (e) { next(e); }
});

export default router;
