// npm run migrate : applies database/migrations/*.sql in order. Additive and safe to repeat.
import "dotenv/config";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { pool } from "../config/db.js";

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "database", "migrations");
const files = fs.readdirSync(dir).filter((f) => f.endsWith(".sql")).sort();

async function hasColumn(table, col) {
  const [r] = await pool.query(
    "SELECT 1 FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name = ? AND column_name = ?", [table, col]);
  return r.length > 0;
}

for (const f of files) {
  const sql = fs.readFileSync(path.join(dir, f), "utf8").replace(/--.*$/gm, "");
  for (const stmt of sql.split(";").map((s) => s.trim()).filter(Boolean)) {
    if (/^USE\s/i.test(stmt)) continue;
    const m = stmt.match(/^ALTER TABLE (\w+) ADD COLUMN IF NOT EXISTS (\w+) (.+?)(?: AFTER \w+)?$/is);
    if (m) {
      if (!(await hasColumn(m[1], m[2]))) { await pool.query(`ALTER TABLE ${m[1]} ADD COLUMN ${m[2]} ${m[3]}`); console.log("added column", m[1] + "." + m[2]); }
      continue;
    }
    await pool.query(stmt);
  }
  console.log("applied", f);
}
await pool.end();
