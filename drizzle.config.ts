import "dotenv/config";
import { defineConfig } from "drizzle-kit";

export default defineConfig({
  out: "./migrations",
  schema: "./shared/schema.ts",
  dialect: "postgresql",
  dbCredentials: {
    host: "aws-1-eu-west-1.pooler.supabase.com",
    port: 6543,
    user: "postgres.vagngetsphwzjrrnmyqp",
    password: "KilimoHub4900",
    database: "postgres",
    ssl: { rejectUnauthorized: false },
  },
  verbose: true,
  strict: true,
});
