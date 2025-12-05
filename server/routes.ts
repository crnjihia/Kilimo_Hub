import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertCropSchema, 
  insertActivitySchema, 
  insertReminderSchema,
  insertProfileSchema 
} from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // ========== PROFILES ==========
  
  app.post("/api/profiles", async (req, res) => {
    try {
      const data = insertProfileSchema.parse(req.body);
      
      // Check if profile already exists
      const existing = await storage.getProfileByEmail(data.email);
      if (existing) {
        return res.status(400).json({ error: "Profile with this email already exists" });
      }
      
      const profile = await storage.createProfile(data);
      res.status(201).json(profile);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to create profile" });
    }
  });

  app.get("/api/profiles/:id", async (req, res) => {
    try {
      const profile = await storage.getProfile(req.params.id);
      if (!profile) {
        return res.status(404).json({ error: "Profile not found" });
      }
      res.json(profile);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch profile" });
    }
  });

  app.patch("/api/profiles/:id", async (req, res) => {
    try {
      const profile = await storage.updateProfile(req.params.id, req.body);
      if (!profile) {
        return res.status(404).json({ error: "Profile not found" });
      }
      res.json(profile);
    } catch (error) {
      res.status(500).json({ error: "Failed to update profile" });
    }
  });

  // ========== CROPS ==========
  
  app.get("/api/crops", async (req, res) => {
    try {
      const userId = req.query.userId as string;
      if (!userId) {
        return res.status(400).json({ error: "userId is required" });
      }
      const crops = await storage.getCropsByUser(userId);
      res.json(crops);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch crops" });
    }
  });

  app.get("/api/crops/:id", async (req, res) => {
    try {
      const crop = await storage.getCrop(req.params.id);
      if (!crop) {
        return res.status(404).json({ error: "Crop not found" });
      }
      res.json(crop);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch crop" });
    }
  });

  app.post("/api/crops", async (req, res) => {
    try {
      const data = insertCropSchema.parse(req.body);
      const crop = await storage.createCrop(data);
      res.status(201).json(crop);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to create crop" });
    }
  });

  app.patch("/api/crops/:id", async (req, res) => {
    try {
      const crop = await storage.updateCrop(req.params.id, req.body);
      if (!crop) {
        return res.status(404).json({ error: "Crop not found" });
      }
      res.json(crop);
    } catch (error) {
      res.status(500).json({ error: "Failed to update crop" });
    }
  });

  app.delete("/api/crops/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteCrop(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Crop not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete crop" });
    }
  });

  // ========== ACTIVITIES ==========
  
  app.get("/api/activities", async (req, res) => {
    try {
      const { userId, cropId } = req.query;
      
      if (cropId) {
        const activities = await storage.getActivitiesByCrop(cropId as string);
        return res.json(activities);
      }
      
      if (userId) {
        const activities = await storage.getActivitiesByUser(userId as string);
        return res.json(activities);
      }
      
      res.status(400).json({ error: "userId or cropId is required" });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch activities" });
    }
  });

  app.get("/api/activities/:id", async (req, res) => {
    try {
      const activity = await storage.getActivity(req.params.id);
      if (!activity) {
        return res.status(404).json({ error: "Activity not found" });
      }
      res.json(activity);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch activity" });
    }
  });

  app.post("/api/activities", async (req, res) => {
    try {
      const data = insertActivitySchema.parse(req.body);
      const activity = await storage.createActivity(data);
      res.status(201).json(activity);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to create activity" });
    }
  });

  app.patch("/api/activities/:id", async (req, res) => {
    try {
      const activity = await storage.updateActivity(req.params.id, req.body);
      if (!activity) {
        return res.status(404).json({ error: "Activity not found" });
      }
      res.json(activity);
    } catch (error) {
      res.status(500).json({ error: "Failed to update activity" });
    }
  });

  app.delete("/api/activities/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteActivity(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Activity not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete activity" });
    }
  });

  // ========== REMINDERS ==========
  
  app.get("/api/reminders", async (req, res) => {
    try {
      const userId = req.query.userId as string;
      if (!userId) {
        return res.status(400).json({ error: "userId is required" });
      }
      const reminders = await storage.getRemindersByUser(userId);
      res.json(reminders);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch reminders" });
    }
  });

  app.get("/api/reminders/:id", async (req, res) => {
    try {
      const reminder = await storage.getReminder(req.params.id);
      if (!reminder) {
        return res.status(404).json({ error: "Reminder not found" });
      }
      res.json(reminder);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch reminder" });
    }
  });

  app.post("/api/reminders", async (req, res) => {
    try {
      const data = insertReminderSchema.parse(req.body);
      const reminder = await storage.createReminder(data);
      res.status(201).json(reminder);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to create reminder" });
    }
  });

  app.patch("/api/reminders/:id", async (req, res) => {
    try {
      const reminder = await storage.updateReminder(req.params.id, req.body);
      if (!reminder) {
        return res.status(404).json({ error: "Reminder not found" });
      }
      res.json(reminder);
    } catch (error) {
      res.status(500).json({ error: "Failed to update reminder" });
    }
  });

  app.delete("/api/reminders/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteReminder(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Reminder not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete reminder" });
    }
  });

  // ========== WEATHER ==========
  
  app.get("/api/weather", async (req, res) => {
    try {
      const apiKey = process.env.OPENWEATHER_API_KEY;
      
      if (!apiKey) {
        return res.json(generateMockWeather());
      }

      const lat = req.query.lat || "0.3476";
      const lon = req.query.lon || "32.5825";
      const location = req.query.location || "Kampala";

      // Fetch current weather
      const currentResponse = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`
      );

      if (!currentResponse.ok) {
        console.error("OpenWeather API error:", await currentResponse.text());
        return res.json(generateMockWeather());
      }

      const currentData = await currentResponse.json();

      // Fetch 5-day forecast (free tier)
      const forecastResponse = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`
      );

      let forecastData = null;
      if (forecastResponse.ok) {
        forecastData = await forecastResponse.json();
      }

      const weather = {
        location: currentData.name || location,
        current: {
          temp: currentData.main?.temp || 25,
          humidity: currentData.main?.humidity || 65,
          windSpeed: Math.round((currentData.wind?.speed || 5) * 3.6), // Convert m/s to km/h
          description: currentData.weather?.[0]?.description || "Clear",
          icon: currentData.weather?.[0]?.icon || "01d",
          feelsLike: currentData.main?.feels_like || 24,
        },
        forecast: generateForecast(forecastData),
        alerts: generateAlerts(currentData, forecastData),
      };

      res.json(weather);
    } catch (error) {
      console.error("Weather fetch error:", error);
      res.json(generateMockWeather());
    }
  });

  // ========== HEALTH CHECK ==========
  
  app.get("/api/health", (req, res) => {
    res.json({ 
      status: "ok", 
      timestamp: new Date().toISOString(),
      hasWeatherKey: !!process.env.OPENWEATHER_API_KEY,
    });
  });

  return httpServer;
}

// Helper functions for weather
function generateMockWeather() {
  const today = new Date();
  const forecast = [];

  for (let i = 0; i < 7; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() + i);
    const baseTemp = 22 + Math.random() * 8;
    forecast.push({
      date: date.toISOString().split("T")[0],
      tempMax: Math.round(baseTemp + 5),
      tempMin: Math.round(baseTemp - 5),
      description: ["Sunny", "Partly cloudy", "Cloudy", "Light rain"][
        Math.floor(Math.random() * 4)
      ],
      icon: "02d",
      rain: Math.round(Math.random() * 100),
    });
  }

  return {
    location: "Demo Location",
    current: {
      temp: Math.round(24 + Math.random() * 6),
      humidity: Math.round(50 + Math.random() * 30),
      windSpeed: Math.round(5 + Math.random() * 15),
      description: "Partly cloudy",
      icon: "02d",
      feelsLike: Math.round(23 + Math.random() * 5),
    },
    forecast,
    alerts:
      Math.random() > 0.5
        ? [
            {
              type: "Rain Alert",
              message: "Rain expected tomorrow - consider watering today",
              severity: "medium",
            },
          ]
        : [],
  };
}

function generateForecast(forecastData: any) {
  if (!forecastData?.list) {
    const today = new Date();
    const forecast = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() + i);
      const baseTemp = 22 + Math.random() * 8;
      forecast.push({
        date: date.toISOString().split("T")[0],
        tempMax: Math.round(baseTemp + 5),
        tempMin: Math.round(baseTemp - 5),
        description: "Partly cloudy",
        icon: "02d",
        rain: Math.round(Math.random() * 40),
      });
    }
    return forecast;
  }

  const dailyForecasts: { [key: string]: any[] } = {};
  
  for (const item of forecastData.list) {
    const date = item.dt_txt.split(" ")[0];
    if (!dailyForecasts[date]) {
      dailyForecasts[date] = [];
    }
    dailyForecasts[date].push(item);
  }

  return Object.entries(dailyForecasts)
    .slice(0, 7)
    .map(([date, items]) => {
      const temps = items.map((i) => i.main.temp);
      const rainProbs = items.map((i) => (i.pop || 0) * 100);
      const midItem = items[Math.floor(items.length / 2)];

      return {
        date,
        tempMax: Math.round(Math.max(...temps)),
        tempMin: Math.round(Math.min(...temps)),
        description: midItem.weather?.[0]?.description || "Clear",
        icon: midItem.weather?.[0]?.icon || "01d",
        rain: Math.round(Math.max(...rainProbs)),
      };
    });
}

function generateAlerts(currentData: any, forecastData: any) {
  const alerts = [];

  if (forecastData?.list) {
    const tomorrow = forecastData.list.slice(0, 8);
    const willRain = tomorrow.some((item: any) => (item.pop || 0) > 0.5);
    if (willRain) {
      alerts.push({
        type: "Rain Alert",
        message: "Rain expected soon - plan your activities accordingly",
        severity: "medium",
      });
    }
  }

  if (currentData?.main?.temp > 35) {
    alerts.push({
      type: "Heat Warning",
      message: "High temperatures expected - ensure adequate irrigation",
      severity: "high",
    });
  }

  if (currentData?.wind?.speed > 10) {
    alerts.push({
      type: "Wind Advisory",
      message: "Strong winds - avoid spraying pesticides today",
      severity: "medium",
    });
  }

  return alerts;
}
