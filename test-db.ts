// test-db.ts (in root)
import { pool } from "./server/db";

async function testConnection() {
  try {
    const client = await pool.connect();
    const result = await client.query("SELECT NOW()");
    console.log("✅ Database connected successfully!");
    console.log("Current time from DB:", result.rows[0]);
    client.release();
    await pool.end();
  } catch (error) {
    console.error("❌ Database connection failed:", error);
    process.exit(1);
  }
}

testConnection();
