import multer from "multer";
import path from "path";
import fs from "fs";
import crypto from "crypto";
import { fileURLToPath } from "url";

export const UPLOAD_ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "uploads");
const MB = 1024 * 1024;

// Extension is chosen by US from the validated MIME type. The user's file name is never used on disk.
const EXT = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp", "image/gif": ".gif",
  "video/mp4": ".mp4", "video/webm": ".webm", "application/pdf": ".pdf" };
export const IMAGE = ["image/jpeg", "image/png", "image/webp", "image/gif"];
export const VIDEO = ["video/mp4", "video/webm"];
export const DOC = ["application/pdf"];
export const kindOf = (mime) => (IMAGE.includes(mime) ? "image" : VIDEO.includes(mime) ? "video" : "file");

for (const d of ["profiles", "media", "messages"]) fs.mkdirSync(path.join(UPLOAD_ROOT, d), { recursive: true });

export function makeUploader(subdir, allowed, maxBytes, maxFiles = 1) {
  return multer({
    storage: multer.diskStorage({
      destination: (_req, _file, cb) => cb(null, path.join(UPLOAD_ROOT, subdir)),
      filename: (_req, file, cb) => cb(null, crypto.randomBytes(16).toString("hex") + (EXT[file.mimetype] || "")),
    }),
    fileFilter: (_req, file, cb) =>
      allowed.includes(file.mimetype) ? cb(null, true) : cb(Object.assign(new Error("This file type is not allowed"), { status: 415 })),
    limits: { fileSize: maxBytes, files: maxFiles },
  });
}

// Read the real file signature so a renamed .exe/.html cannot pass as an image or video.
export function sniff(filePath) {
  const fd = fs.openSync(filePath, "r"); const b = Buffer.alloc(16);
  fs.readSync(fd, b, 0, 16, 0); fs.closeSync(fd);
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b.slice(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]))) return "image/png";
  if (b.slice(0, 4).toString() === "GIF8") return "image/gif";
  if (b.slice(0, 4).toString() === "RIFF" && b.slice(8, 12).toString() === "WEBP") return "image/webp";
  if (b.slice(4, 8).toString() === "ftyp") return "video/mp4";
  if (b.slice(0, 4).equals(Buffer.from([0x1a, 0x45, 0xdf, 0xa3]))) return "video/webm";
  if (b.slice(0, 4).toString() === "%PDF") return "application/pdf";
  return null;
}

export function removeFile(rel) {
  if (!rel) return;
  const abs = path.resolve(UPLOAD_ROOT, rel);
  if (abs.startsWith(UPLOAD_ROOT + path.sep)) fs.promises.unlink(abs).catch(() => {});
}

// Check real signature + per-kind size cap. Deletes the file and throws on failure.
export function verifyUpload(file, caps) {
  const real = sniff(file.path);
  const kind = kindOf(file.mimetype);
  const limit = caps[kind];
  const bad = !real || real !== file.mimetype
    ? "The file content does not match its type"
    : !limit ? "This file type is not allowed here"
    : file.size > limit ? `File too large (max ${Math.round(limit / MB)} MB for ${kind}s)` : null;
  if (bad) { fs.promises.unlink(file.path).catch(() => {}); throw Object.assign(new Error(bad), { status: bad.startsWith("File too") ? 413 : 415 }); }
  return kind;
}
export const relPath = (file) => path.relative(UPLOAD_ROOT, file.path).split(path.sep).join("/");
export { MB };

// Runs a multer middleware as a promise so routes can use async/await.
export const runUpload = (mw, req, res) => new Promise((ok, fail) => mw(req, res, (e) => (e ? fail(e) : ok())));
