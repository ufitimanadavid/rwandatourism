import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import path from "path";
import { fileURLToPath } from "url";
import { testConnection } from "./config/db.js";
import auth from "./routes/auth.js";
import destinations from "./routes/destinations.js";
import applications from "./routes/applications.js";
import contact from "./routes/contact.js";
import admin from "./routes/admin.js";
import ai from "./routes/ai.js";
import profile from "./routes/profile.js";
import media from "./routes/media.js";
import messages from "./routes/messages.js";

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 16) {
  console.error("JWT_SECRET is missing or too short. Copy .env.example to .env and set it.");
  process.exit(1);
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:5173" }));
app.use(express.json({ limit: "1mb" }));
// Only profile pictures and media are public. The "messages" folder is NEVER served statically (private, checked per request).
const staticOpts = { setHeaders: (res) => res.set("X-Content-Type-Options", "nosniff"), index: false, dotfiles: "deny" };
app.use("/uploads/profiles", express.static(path.join(__dirname, "uploads", "profiles"), staticOpts));
app.use("/uploads/media", express.static(path.join(__dirname, "uploads", "media"), staticOpts));

app.get("/api/health", async (_req, res) => {
  try { await testConnection(); res.json({ status: "ok", database: "connected" }); }
  catch (e) { res.status(500).json({ status: "error", database: "not connected", detail: e.code || e.message }); }
});
app.use("/api/auth", auth);
app.use("/api/destinations", destinations);
app.use("/api/applications", applications);
app.use("/api/contact", contact);
app.use("/api/admin", admin);
app.use("/api/ai", ai);
app.use("/api/profile", profile);
app.use("/api/media", media);
app.use("/api/messages", messages);

app.use((_req, res) => res.status(404).json({ message: "Not found" }));
app.use((err, _req, res, _next) => {
  if (err.code === "LIMIT_FILE_SIZE") return res.status(413).json({ message: "File is too large" });
  if (err.code === "LIMIT_FILE_COUNT" || err.code === "LIMIT_UNEXPECTED_FILE") return res.status(422).json({ message: "Too many files" });
  if (err.status === 415 || err.status === 413) return res.status(err.status).json({ message: err.message });
  console.error(err);
  if (err.code === "ER_DUP_ENTRY") return res.status(409).json({ message: "That record already exists" });
  res.status(500).json({ message: "Server error" });
});

const port = Number(process.env.PORT || 5000);
app.listen(port, async () => {
  console.log(`API running on http://localhost:${port}`);
  try { await testConnection(); console.log("MySQL connected"); }
  catch (e) { console.error("MySQL NOT connected:", e.code || e.message, "- is XAMPP MySQL started and the database imported?"); }
});
