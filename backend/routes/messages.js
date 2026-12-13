import { Router } from "express";
import path from "path";
import { pool } from "../config/db.js";
import { requireAuth, requireAdmin } from "../middleware/auth.js";
import {
  makeUploader,
  IMAGE,
  VIDEO,
  verifyUpload,
  relPath,
  removeFile,
  runUpload,
  UPLOAD_ROOT,
  MB,
} from "../utils/upload.js";

const router = Router();
const CAPS = { image: 5 * MB, video: 25 * MB };

const upload = makeUploader("messages", [...IMAGE, ...VIDEO], 25 * MB, 3)
  .array("attachments", 3);

router.use(requireAuth);

async function thread(userId) {
  const messagesResult = await pool.query(
    `SELECT m.id, m.sender_id, m.body, m.read_at, m.created_at,
            u.full_name AS sender_name,
            u.profile_image AS sender_image,
            u.role AS sender_role
     FROM messages m
     JOIN users u ON u.id = m.sender_id
     WHERE m.conversation_user_id = $1
     ORDER BY m.id ASC
     LIMIT 500`,
    [userId]
  );

  const msgs = messagesResult.rows;
  if (!msgs.length) return [];

  const ids = msgs.map((m) => m.id);

  const attachmentsResult = await pool.query(
    `SELECT id, message_id, original_name, mime_type, kind
     FROM message_attachments
     WHERE message_id = ANY($1::int[])`,
    [ids]
  );

  return msgs.map((m) => ({
    ...m,
    attachments: attachmentsResult.rows.filter(
      (a) => String(a.message_id) === String(m.id)
    ),
  }));
}

// Create message + attachments for a conversation.
async function post(req, res, conversationUserId) {
  await runUpload(upload, req, res);

  const files = req.files || [];
  const text = String(req.body.body || "").trim();

  const discard = () => files.forEach((f) => removeFile(relPath(f)));

  if (!text && !files.length) {
    return res.status(422).json({
      message: "Write a message or attach a file",
    });
  }

  if (text.length > 4000) {
    discard();
    return res.status(422).json({
      message: "Message is too long (max 4000 characters)",
    });
  }

  try {
    files.forEach((f) => verifyUpload(f, CAPS));
  } catch (e) {
    discard();
    throw e;
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const messageResult = await client.query(
      `INSERT INTO messages (conversation_user_id, sender_id, body)
       VALUES ($1, $2, $3)
       RETURNING id`,
      [conversationUserId, req.user.id, text || null]
    );

    const messageId = messageResult.rows[0].id;

    for (const f of files) {
      await client.query(
        `INSERT INTO message_attachments
         (message_id, file_path, original_name, mime_type, kind, size_bytes)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [
          messageId,
          relPath(f),
          String(f.originalname).slice(0, 200),
          f.mimetype,
          f.mimetype.startsWith("video") ? "video" : "image",
          f.size,
        ]
      );
    }

    await client.query("COMMIT");

    res.status(201).json({ id: messageId });
  } catch (e) {
    await client.query("ROLLBACK");
    discard();
    throw e;
  } finally {
    client.release();
  }
}

// Registered USER: only their own conversation
const usersOnly = (req, res, next) =>
  req.user.role === "ADMIN"
    ? res.status(403).json({
        message: "Administrators use the admin inbox",
      })
    : next();

router.get("/", usersOnly, async (req, res, next) => {
  try {
    await pool.query(
      `UPDATE messages
       SET read_at = NOW()
       WHERE conversation_user_id = $1
         AND sender_id <> $1
         AND read_at IS NULL`,
      [req.user.id]
    );

    res.json(await thread(req.user.id));
  } catch (e) {
    next(e);
  }
});

router.post("/", usersOnly, async (req, res, next) => {
  try {
    await post(req, res, req.user.id);
  } catch (e) {
    next(e);
  }
});

router.get("/unread-count", async (req, res, next) => {
  try {
    const result =
      req.user.role === "ADMIN"
        ? await pool.query(
            `SELECT COUNT(*) AS c
             FROM messages
             WHERE sender_id = conversation_user_id
               AND read_at IS NULL`
          )
        : await pool.query(
            `SELECT COUNT(*) AS c
             FROM messages
             WHERE conversation_user_id = $1
               AND sender_id <> $1
               AND read_at IS NULL`,
            [req.user.id]
          );

    res.json({ unread: Number(result.rows[0].c) });
  } catch (e) {
    next(e);
  }
});

// ADMIN inbox
router.get("/admin/conversations", requireAdmin, async (_req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT u.id, u.full_name, u.email, u.profile_image,
        (SELECT body
         FROM messages
         WHERE conversation_user_id = u.id
         ORDER BY id DESC LIMIT 1) AS last_body,

        (SELECT COUNT(*)
         FROM message_attachments a
         JOIN messages mm ON mm.id = a.message_id
         WHERE mm.id = (
           SELECT MAX(id)
           FROM messages
           WHERE conversation_user_id = u.id
         )) AS last_attachments,

        (SELECT MAX(created_at)
         FROM messages
         WHERE conversation_user_id = u.id) AS last_at,

        (SELECT COUNT(*)
         FROM messages
         WHERE conversation_user_id = u.id
           AND sender_id = u.id
           AND read_at IS NULL) AS unread

       FROM users u
       WHERE u.role = 'USER'
         AND EXISTS (
           SELECT 1
           FROM messages
           WHERE conversation_user_id = u.id
         )
       ORDER BY last_at DESC`
    );

    res.json(result.rows);
  } catch (e) {
    next(e);
  }
});

async function targetUser(req, res) {
  const result = await pool.query(
    `SELECT id, full_name, email, profile_image
     FROM users
     WHERE id = $1 AND role = 'USER'`,
    [req.params.userId]
  );

  if (!result.rows[0]) {
    res.status(404).json({ message: "User not found" });
    return null;
  }

  return result.rows[0];
}

router.get(
  "/admin/conversations/:userId",
  requireAdmin,
  async (req, res, next) => {
    try {
      const user = await targetUser(req, res);
      if (!user) return;

      await pool.query(
        `UPDATE messages
         SET read_at = NOW()
         WHERE conversation_user_id = $1
           AND sender_id = $1
           AND read_at IS NULL`,
        [user.id]
      );

      res.json({
        user,
        messages: await thread(user.id),
      });
    } catch (e) {
      next(e);
    }
  }
);

router.post(
  "/admin/conversations/:userId",
  requireAdmin,
  async (req, res, next) => {
    try {
      const user = await targetUser(req, res);
      if (!user) return;

      await post(req, res, user.id);
    } catch (e) {
      next(e);
    }
  }
);

// Admin: list registered users
router.get("/admin/users", requireAdmin, async (_req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT id, full_name, email, profile_image
       FROM users
       WHERE role = 'USER'
       ORDER BY full_name
       LIMIT 500`
    );

    res.json(result.rows);
  } catch (e) {
    next(e);
  }
});

// Private attachment download (owner or admin only)
router.get("/attachment/:id", async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT a.file_path, a.mime_type, m.conversation_user_id
       FROM message_attachments a
       JOIN messages m ON m.id = a.message_id
       WHERE a.id = $1`,
      [req.params.id]
    );

    const attachment = result.rows[0];

    if (
      !attachment ||
      (
        req.user.role !== "ADMIN" &&
        String(attachment.conversation_user_id) !== String(req.user.id)
      )
    ) {
      return res.status(404).json({ message: "Not found" });
    }

    const abs = path.resolve(UPLOAD_ROOT, attachment.file_path);

    if (!abs.startsWith(UPLOAD_ROOT + path.sep)) {
      return res.status(404).json({ message: "Not found" });
    }

    res.set({
      "Content-Type": attachment.mime_type,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, max-age=3600",
    });

    res.sendFile(abs);
  } catch (e) {
    next(e);
  }
});

export default router;
