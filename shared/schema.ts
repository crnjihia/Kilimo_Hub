import { pgTable, text, varchar, timestamp, integer, decimal, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// User profiles table
export const profiles = pgTable("profiles", {
  id: varchar("id", { length: 36 }).primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  farmSize: text("farm_size"),
  primaryCrops: text("primary_crops").array(),
  location: text("location"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Crops table
export const crops = pgTable("crops", {
  id: varchar("id", { length: 36 }).primaryKey(),
  userId: varchar("user_id", { length: 36 }).notNull(),
  cropName: text("crop_name").notNull(),
  field: text("field"),
  plantingDate: timestamp("planting_date").notNull(),
  expectedHarvestDate: timestamp("expected_harvest_date"),
  notes: text("notes"),
  status: text("status").notNull().default("planted"), // planted, growing, harvested
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Activities table
export const activities = pgTable("activities", {
  id: varchar("id", { length: 36 }).primaryKey(),
  cropId: varchar("crop_id", { length: 36 }).notNull(),
  userId: varchar("user_id", { length: 36 }).notNull(),
  activityType: text("activity_type").notNull(), // planting, irrigation, fertilization, spraying, weeding, harvesting, other
  date: timestamp("date").notNull(),
  cost: decimal("cost", { precision: 10, scale: 2 }),
  notes: text("notes"),
  photoUrl: text("photo_url"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Reminders table
export const reminders = pgTable("reminders", {
  id: varchar("id", { length: 36 }).primaryKey(),
  userId: varchar("user_id", { length: 36 }).notNull(),
  message: text("message").notNull(),
  dueDate: timestamp("due_date").notNull(),
  status: text("status").notNull().default("pending"), // pending, done, snoozed
  type: text("type"), // weather, schedule, manual
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Insert schemas
export const insertProfileSchema = createInsertSchema(profiles).omit({
  createdAt: true,
});

export const insertCropSchema = createInsertSchema(crops).omit({
  createdAt: true,
});

export const insertActivitySchema = createInsertSchema(activities).omit({
  createdAt: true,
});

export const insertReminderSchema = createInsertSchema(reminders).omit({
  createdAt: true,
});

// Types
export type Profile = typeof profiles.$inferSelect;
export type InsertProfile = z.infer<typeof insertProfileSchema>;

export type Crop = typeof crops.$inferSelect;
export type InsertCrop = z.infer<typeof insertCropSchema>;

export type Activity = typeof activities.$inferSelect;
export type InsertActivity = z.infer<typeof insertActivitySchema>;

export type Reminder = typeof reminders.$inferSelect;
export type InsertReminder = z.infer<typeof insertReminderSchema>;

// Weather types (for API responses)
export interface WeatherData {
  current: {
    temp: number;
    humidity: number;
    windSpeed: number;
    description: string;
    icon: string;
    feelsLike: number;
  };
  forecast: Array<{
    date: string;
    tempMax: number;
    tempMin: number;
    description: string;
    icon: string;
    rain: number;
  }>;
  alerts: Array<{
    type: string;
    message: string;
    severity: "low" | "medium" | "high";
  }>;
}

// Activity types
export const ACTIVITY_TYPES = [
  "planting",
  "irrigation",
  "fertilization",
  "spraying",
  "weeding",
  "harvesting",
  "other",
] as const;

export type ActivityType = typeof ACTIVITY_TYPES[number];

// Crop status types
export const CROP_STATUSES = ["planted", "growing", "harvested"] as const;
export type CropStatus = typeof CROP_STATUSES[number];

// Farm size options
export const FARM_SIZES = [
  "small (< 1 acre)",
  "medium (1-10 acres)",
  "large (10-50 acres)",
  "very large (50+ acres)",
] as const;

// Common crop types
export const COMMON_CROPS = [
  "maize",
  "beans",
  "potatoes",
  "wheat",
  "rice",
  "tomatoes",
  "onions",
  "cabbage",
  "carrots",
  "peppers",
  "cassava",
  "groundnuts",
  "soybeans",
  "cotton",
  "sugarcane",
] as const;

// Auth schemas for login/register
export const loginSchema = z.object({
  email: z.string().email("Please enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
