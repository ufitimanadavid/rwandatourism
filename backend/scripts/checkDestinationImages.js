// npm run check-images [path-to-frontend]
// READ-ONLY audit: lists every destination in PostgreSQL and tells you which have a working photo.
// It never changes the database or any file.
import "dotenv/config";
import fs from "fs";
import path from "path";
import crypto from "crypto";
import { fileURLToPath } from "url";
import { pool } from "../config/db.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const frontend = path.resolve(process.argv[2] || path.join(here, "..", "..", "frontend"));
const pub = path.join(frontend, "public");
const imagesJs = path.join(frontend, "src", "data", "images.js");
if (!fs.existsSync(imagesJs)) { console.error("Cannot find", imagesJs, "- pass the frontend folder: npm run check-images ../frontend"); process.exit(1); }
const js = fs.readFileSync(imagesJs, "utf8");

const onDisk = (p) => p && fs.existsSync(path.join(pub, p.replace(/^\//, "")));
const hash = (p) => crypto.createHash("md5").update(fs.readFileSync(path.join(pub, p.replace(/^\//, "")))).digest("hex");
// Find the image path that images.js assigns to a slug: "slug": { src: "/images/..." } or slug: { ... src: bySrc("file.jpg") }
function pathFor(slug) {
  const re = new RegExp(`["']?${slug.replace(/[-]/g, "\\-")}["']?\\s*:\\s*\\{[^}]*?(?:src\\s*:\\s*["']([^"']+)["']|bySrc\\(\\s*["']([^"']+)["']\\s*\\))`, "s");
  const m = js.match(re);
  if (!m) return null;
  if (m[1]) return m[1];
  const g = js.match(new RegExp(`src:\\s*["'](/images/[^"']*${m[2].replace(/[.]/g, "\\.")})["']`));
  return g ? g[1] : null;
}

const { rows } = await pool.query("SELECT d.id, d.slug, d.name, d.image_url, d.is_published, c.name AS category FROM destinations d JOIN destination_categories c ON c.id=d.category_id ORDER BY d.name");
const seen = new Map(); let problems = 0;
console.log(`\nDestinations in database: ${rows.length}   (images.js: ${imagesJs})\n`);
for (const d of rows) {
  const mapped = pathFor(d.slug);
  const src = mapped || d.image_url || "";
  let status = "OK";
  if (!src) status = "NO IMAGE assigned (add it to images.js under slug \"" + d.slug + "\")";
  else if (/^https?:/.test(src)) status = "REMOTE URL (not a local file): " + src;
  else if (!onDisk(src)) status = "FILE MISSING on disk: " + src;
  else { const h = hash(src); if (seen.has(h)) status = `DUPLICATE of ${seen.get(h)} (same photo reused)`; else seen.set(h, d.slug); }
  if (status !== "OK") problems++;
  console.log(`${status === "OK" ? "OK     " : "PROBLEM"}  ${d.slug.padEnd(32)} ${d.name.padEnd(30)} ${src || "-"}${status === "OK" ? "" : "\n         -> " + status}`);
}
// every local /images path mentioned in images.js must exist
const missing = [...new Set([...js.matchAll(/["'](\/images\/[^"']+)["']/g)].map((m) => m[1]))].filter((p) => !onDisk(p));
console.log(`\nPaths in images.js that do not exist on disk: ${missing.length}`); missing.forEach((p) => console.log("  -", p));
console.log(`\n${problems === 0 && !missing.length ? "All destinations have a working, unique image." : problems + " destination(s) need attention."}`);
await pool.end();
process.exit(problems || missing.length ? 2 : 0);
