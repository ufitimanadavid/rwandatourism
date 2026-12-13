// npm run migrate: applies database/migrations/*.sql in order.
// Additive and safe to repeat.

import "dotenv/config";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { pool } from "../config/db.js";

const dir = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "..",
  "database",
  "migrations"
);

const files = fs.readdirSync(dir).filter((f) => f.endsWith(".sql")).sort();

async function hasColumn(table, col) {
  const result = await pool.query(
    `SELECT 1
     FROM information_schema.columns
     WHERE table_schema = current_schema()
       AND table_name = $1
       AND column_name = $2`,
    [table, col]
  );

  return result.rows.length > 0;
}

try {
  for (const file of files) {
    const sql = fs.readFileSync(path.join(dir, file), "utf8")
      .replace(/--.*$/gm, "");

    const statements = sql
      .split(";")
      .map((statement) => statement.trim())
      .filter(Boolean);

    for (const statement of statements) {
      if (/^USE\s/i.test(statement)) continue;

      const match = statement.match(
        /^ALTER TABLE (\w+) ADD COLUMN IF NOT EXISTS (\w+) ([\s\S]+?)$/i
      );

      if (match) {
        const [, table, column, definition] = match;

        if (!(await hasColumn(table, column))) {
          await pool.query(
            `ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`
          );
          console.log("Added column:", `${table}.${column}`);
        }

        continue;
      }

      await pool.query(statement);
    }

    console.log("Applied:", file);
  }
} catch (error) {
  console.error("Migration failed:", error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
