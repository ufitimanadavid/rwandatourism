import "dotenv/config";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { pool } from "../config/db.js";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const databaseDir = path.resolve(scriptDir, "../database");

const files = [
  "schema.sql",
  "seed.sql",
  "migrations/002_messaging_media_profile.sql",
];

const client = await pool.connect();

try {
  await client.query("BEGIN");

  for (const file of files) {
    const filePath = path.join(databaseDir, file);

    if (!fs.existsSync(filePath)) {
      throw new Error(`Database file not found: ${filePath}`);
    }

    const sql = fs.readFileSync(filePath, "utf8")
      .replace(/--.*$/gm, "");

    const statements = sql
      .split(";")
      .map((statement) => statement.trim())
      .filter(Boolean);

    for (const statement of statements) {
      await client.query(statement);
    }

    console.log(`Applied successfully: ${file}`);
  }

  await client.query("COMMIT");
  console.log("Database initialization completed successfully.");
} catch (error) {
  await client.query("ROLLBACK");
  console.error("Database initialization failed:", error);
  process.exitCode = 1;
} finally {
  client.release();
  await pool.end();
}
