// server/db.ts
import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "@shared/schema";

const { Pool } = pg;

// Fallback to the pooler URL if DATABASE_URL isn't set
const DATABASE_URL =
  process.env.DATABASE_URL ||
  "postgresql://postgres.vagngetsphwzjrrnmyqp:KilimoHub4900@aws-1-eu-west-1.pooler.supabase.com:5432/postgres";

export const pool = new Pool({
  connectionString: DATABASE_URL,
  ssl: {
    rejectUnauthorized: false,
  },
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

export const db = drizzle(pool, { schema });

pool.on("error", (err) => {
  console.error("Unexpected error on idle client", err);
});
