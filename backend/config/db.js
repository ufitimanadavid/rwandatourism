
import pg from "pg";
import "dotenv/config";

const { Pool } = pg;

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === "production"
    ? { rejectUnauthorized: false }
    : false,
  max: 10,
});

export async function testConnection() {
  const result = await pool.query("SELECT 1 AS ok");
  return Number(result.rows[0].ok) === 1;
}
