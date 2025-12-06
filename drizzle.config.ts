import "dotenv/config";
import { defineConfig } from "drizzle-kit";

export default defineConfig({
  out: "./migrations", // folder where migration files are stored
  schema: "./shared/schema.ts", // path to your Drizzle schema
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL || "", // ensure DATABASE_URL is set in .env
  },
});
