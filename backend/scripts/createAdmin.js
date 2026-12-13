// Usage (PowerShell): $env:ADMIN_EMAIL="you@example.com"; $env:ADMIN_PASSWORD="StrongPass123"; npm run create-admin
import "dotenv/config";
import bcrypt from "bcryptjs";
import { pool } from "../config/db.js";

const email = process.env.ADMIN_EMAIL; const password = process.env.ADMIN_PASSWORD;
if (!email || !password || password.length < 8) {
  console.error("Set ADMIN_EMAIL and ADMIN_PASSWORD (min 8 chars) first."); process.exit(1);
}
const hash = await bcrypt.hash(password, 12);
await pool.query(
  `INSERT INTO users (full_name,email,password_hash,role) VALUES ('Administrator',?,?, 'ADMIN')
   ON DUPLICATE KEY UPDATE role='ADMIN', password_hash=VALUES(password_hash)`, [email.toLowerCase(), hash]);
console.log("Admin ready:", email);
await pool.end();
