import { testConnection, pool } from "../config/db.js";
try { await testConnection(); console.log("OK: connected to PostgreSQL"); }
catch (e) { console.error("FAILED:", e.code || e.message); process.exitCode = 1; }
await pool.end();
