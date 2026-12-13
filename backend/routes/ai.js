import { Router } from "express";
import { body } from "express-validator";
import rateLimit from "express-rate-limit";
import { validate } from "../middleware/validate.js";

const router = Router();
const limiter = rateLimit({ windowMs: 60 * 1000, max: 15 });

const SYSTEM = `You are the tourism assistant for ALICIA TOURISM RWANDA. Help visitors with Rwanda destinations
(national parks, lakes, forests, culture), trip ideas, climate and sustainable tourism, and how to submit a tourism application.
Rules: never invent hotel prices, availability, permit fees, opening hours or official requirements. If you do not know or it may have
changed, say so and tell the visitor to confirm with the company or official Rwandan sources. Applications on this site are requests,
not confirmed bookings. Reply in the visitor's language (Kinyarwanda, English, French, etc.). Keep answers concise.`;

router.post("/chat", limiter,
  body("messages").isArray({ min: 1, max: 20 }),
  body("messages.*.content").isString().isLength({ max: 2000 }),
  validate,
  async (req, res) => {
    if (!process.env.GROK_API_KEY) return res.status(503).json({ message: "The assistant is not configured yet." });
    try {
      const history = req.body.messages
        .filter((m) => ["user", "assistant"].includes(m.role))
        .map((m) => ({ role: m.role, content: m.content }));
      const r = await fetch("https://api.x.ai/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.GROK_API_KEY}` },
        body: JSON.stringify({ model: process.env.GROK_MODEL || "grok-3-mini", messages: [{ role: "system", content: SYSTEM }, ...history] }),
      });
      if (!r.ok) return res.status(502).json({ message: "The assistant is unavailable right now." });
      const data = await r.json();
      res.json({ reply: data.choices?.[0]?.message?.content || "" });
    } catch {
      res.status(502).json({ message: "The assistant is unavailable right now." });
    }
  });

export default router;
