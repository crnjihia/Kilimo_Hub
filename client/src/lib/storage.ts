// Offline-first storage utility using localStorage
import type { Profile, Crop, Activity, Reminder, WeatherData } from "@shared/schema";

const STORAGE_KEYS = {
  USER: "farmassist_user",
  CROPS: "farmassist_crops",
  ACTIVITIES: "farmassist_activities",
  REMINDERS: "farmassist_reminders",
  WEATHER: "farmassist_weather",
  WEATHER_TIMESTAMP: "farmassist_weather_timestamp",
  SYNC_QUEUE: "farmassist_sync_queue",
} as const;

// Generate unique IDs
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

// User/Profile management
export function saveUser(user: Profile): void {
  localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
}

export function getUser(): Profile | null {
  const data = localStorage.getItem(STORAGE_KEYS.USER);
  return data ? JSON.parse(data) : null;
}

export function clearUser(): void {
  localStorage.removeItem(STORAGE_KEYS.USER);
}

export function updateUserProfile(updates: Partial<Profile>): Profile | null {
  const user = getUser();
  if (!user) return null;
  const updatedUser = { ...user, ...updates };
  saveUser(updatedUser);
  return updatedUser;
}

// Crops management
export function getCrops(): Crop[] {
  const data = localStorage.getItem(STORAGE_KEYS.CROPS);
  return data ? JSON.parse(data) : [];
}

export function getCropsByUser(userId: string): Crop[] {
  return getCrops().filter(crop => crop.userId === userId);
}

export function getCropById(id: string): Crop | undefined {
  return getCrops().find(crop => crop.id === id);
}

export function saveCrop(crop: Crop): Crop {
  const crops = getCrops();
  const existingIndex = crops.findIndex(c => c.id === crop.id);
  if (existingIndex >= 0) {
    crops[existingIndex] = crop;
  } else {
    crops.push(crop);
  }
  localStorage.setItem(STORAGE_KEYS.CROPS, JSON.stringify(crops));
  return crop;
}

export function deleteCrop(id: string): void {
  const crops = getCrops().filter(c => c.id !== id);
  localStorage.setItem(STORAGE_KEYS.CROPS, JSON.stringify(crops));
  // Also delete related activities
  const activities = getActivities().filter(a => a.cropId !== id);
  localStorage.setItem(STORAGE_KEYS.ACTIVITIES, JSON.stringify(activities));
}

// Activities management
export function getActivities(): Activity[] {
  const data = localStorage.getItem(STORAGE_KEYS.ACTIVITIES);
  return data ? JSON.parse(data) : [];
}

export function getActivitiesByCrop(cropId: string): Activity[] {
  return getActivities().filter(a => a.cropId === cropId);
}

export function getActivitiesByUser(userId: string): Activity[] {
  return getActivities().filter(a => a.userId === userId);
}

export function saveActivity(activity: Activity): Activity {
  const activities = getActivities();
  const existingIndex = activities.findIndex(a => a.id === activity.id);
  if (existingIndex >= 0) {
    activities[existingIndex] = activity;
  } else {
    activities.push(activity);
  }
  localStorage.setItem(STORAGE_KEYS.ACTIVITIES, JSON.stringify(activities));
  return activity;
}

export function deleteActivity(id: string): void {
  const activities = getActivities().filter(a => a.id !== id);
  localStorage.setItem(STORAGE_KEYS.ACTIVITIES, JSON.stringify(activities));
}

// Reminders management
export function getReminders(): Reminder[] {
  const data = localStorage.getItem(STORAGE_KEYS.REMINDERS);
  return data ? JSON.parse(data) : [];
}

export function getRemindersByUser(userId: string): Reminder[] {
  return getReminders().filter(r => r.userId === userId);
}

export function getPendingReminders(userId: string): Reminder[] {
  return getRemindersByUser(userId).filter(r => r.status === "pending");
}

export function saveReminder(reminder: Reminder): Reminder {
  const reminders = getReminders();
  const existingIndex = reminders.findIndex(r => r.id === reminder.id);
  if (existingIndex >= 0) {
    reminders[existingIndex] = reminder;
  } else {
    reminders.push(reminder);
  }
  localStorage.setItem(STORAGE_KEYS.REMINDERS, JSON.stringify(reminders));
  return reminder;
}

export function updateReminderStatus(id: string, status: "pending" | "done" | "snoozed"): Reminder | null {
  const reminders = getReminders();
  const index = reminders.findIndex(r => r.id === id);
  if (index < 0) return null;
  
  reminders[index] = { ...reminders[index], status };
  localStorage.setItem(STORAGE_KEYS.REMINDERS, JSON.stringify(reminders));
  return reminders[index];
}

export function deleteReminder(id: string): void {
  const reminders = getReminders().filter(r => r.id !== id);
  localStorage.setItem(STORAGE_KEYS.REMINDERS, JSON.stringify(reminders));
}

// Weather caching
export function saveWeather(weather: WeatherData): void {
  localStorage.setItem(STORAGE_KEYS.WEATHER, JSON.stringify(weather));
  localStorage.setItem(STORAGE_KEYS.WEATHER_TIMESTAMP, Date.now().toString());
}

export function getWeather(): WeatherData | null {
  const data = localStorage.getItem(STORAGE_KEYS.WEATHER);
  return data ? JSON.parse(data) : null;
}

export function isWeatherFresh(maxAgeMinutes: number = 30): boolean {
  const timestamp = localStorage.getItem(STORAGE_KEYS.WEATHER_TIMESTAMP);
  if (!timestamp) return false;
  const age = Date.now() - parseInt(timestamp);
  return age < maxAgeMinutes * 60 * 1000;
}

// Sync queue for offline operations
interface SyncItem {
  id: string;
  type: "create" | "update" | "delete";
  entity: "crop" | "activity" | "reminder" | "profile";
  data: unknown;
  timestamp: number;
}

export function addToSyncQueue(item: Omit<SyncItem, "timestamp">): void {
  const queue = getSyncQueue();
  queue.push({ ...item, timestamp: Date.now() });
  localStorage.setItem(STORAGE_KEYS.SYNC_QUEUE, JSON.stringify(queue));
}

export function getSyncQueue(): SyncItem[] {
  const data = localStorage.getItem(STORAGE_KEYS.SYNC_QUEUE);
  return data ? JSON.parse(data) : [];
}

export function clearSyncQueue(): void {
  localStorage.setItem(STORAGE_KEYS.SYNC_QUEUE, JSON.stringify([]));
}

// Check if online
export function isOnline(): boolean {
  return navigator.onLine;
}

// Clear all data (for logout)
export function clearAllData(): void {
  Object.values(STORAGE_KEYS).forEach(key => {
    localStorage.removeItem(key);
  });
}

// Get summary statistics
export function getUserStats(userId: string) {
  const crops = getCropsByUser(userId);
  const activities = getActivitiesByUser(userId);
  const reminders = getPendingReminders(userId);

  const totalCost = activities.reduce((sum, a) => sum + (parseFloat(a.cost?.toString() || "0") || 0), 0);
  
  const activeCrops = crops.filter(c => c.status !== "harvested").length;
  const harvestedCrops = crops.filter(c => c.status === "harvested").length;

  const activityBreakdown = ACTIVITY_TYPES_FOR_STATS.reduce((acc, type) => {
    acc[type] = activities.filter(a => a.activityType === type).length;
    return acc;
  }, {} as Record<string, number>);

  return {
    totalCrops: crops.length,
    activeCrops,
    harvestedCrops,
    totalActivities: activities.length,
    pendingReminders: reminders.length,
    totalCost,
    activityBreakdown,
  };
}

const ACTIVITY_TYPES_FOR_STATS = [
  "planting",
  "irrigation", 
  "fertilization",
  "spraying",
  "weeding",
  "harvesting",
  "other",
];
