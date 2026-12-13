// Usage (PowerShell):
// $env:ADMIN_EMAIL="you@example.com"
// $env:ADMIN_PASSWORD="StrongPass123"
// npm run create-admin

import "dotenv/config";
import bcrypt from "bcryptjs";
import { pool } from "../config/db.js";

const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD;

if (!email || !password || password.length < 8) {
  console.error("Set ADMIN_EMAIL and ADMIN_PASSWORD (min 8 chars) first.");
  process.exit(1);
}

try {
  const hash = await bcrypt.hash(password, 12);

  await pool.query(
    `INSERT INTO users (full_name, email, password_hash, role)
     VALUES ('Administrator', $1, $2, 'ADMIN')
     ON CONFLICT (email)
     DO UPDATE SET
       role = 'ADMIN',
       password_hash = EXCLUDED.password_hash`,
    [email, hash]
  );

  console.log("Admin ready:", email);
} catch (error) {
  console.error("Failed to create admin:", error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
