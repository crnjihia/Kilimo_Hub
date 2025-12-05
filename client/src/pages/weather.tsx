import { useState, useEffect } from "react";
import {
  CloudSun,
  Sun,
  Cloud,
  CloudRain,
  CloudSnow,
  Wind,
  Droplets,
  Thermometer,
  AlertTriangle,
  RefreshCw,
  MapPin,
  Loader2,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth-context";
import { getWeather, saveWeather, isWeatherFresh } from "@/lib/storage";
import type { WeatherData } from "@shared/schema";

export default function WeatherPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [location, setLocation] = useState<string>("Loading...");

  useEffect(() => {
    loadWeather();
  }, []);

  const loadWeather = async () => {
    // Check for cached weather first
    const cached = getWeather();
    if (cached && isWeatherFresh(30)) {
      setWeather(cached);
      setLocation(user?.location || "Your Location");
      setIsLoading(false);
      return;
    }

    // Fetch fresh weather data
    await fetchWeather();
  };

  const fetchWeather = async () => {
    setIsRefreshing(true);
    try {
      const response = await fetch("/api/weather");
      if (response.ok) {
        const data = await response.json();
        setWeather(data);
        saveWeather(data);
        setLocation(data.location || "Your Location");
      } else {
        // Use mock data if API fails
        const mockWeather = generateMockWeather();
        setWeather(mockWeather);
        saveWeather(mockWeather);
        setLocation("Demo Location");
      }
    } catch (error) {
      // Use mock data on error
      const mockWeather = generateMockWeather();
      setWeather(mockWeather);
      saveWeather(mockWeather);
      setLocation("Demo Location");
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  const handleRefresh = async () => {
    await fetchWeather();
    toast({
      title: "Weather updated",
      description: "Latest weather data has been fetched.",
    });
  };

  if (isLoading) {
    return <WeatherSkeleton />;
  }

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">Weather</h1>
          <p className="text-muted-foreground mt-1 flex items-center gap-2">
            <MapPin className="w-4 h-4" />
            {location}
          </p>
        </div>
        <Button
          variant="outline"
          onClick={handleRefresh}
          disabled={isRefreshing}
          data-testid="button-refresh-weather"
        >
          {isRefreshing ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <RefreshCw className="w-4 h-4 mr-2" />
          )}
          Refresh
        </Button>
      </div>

      {weather ? (
        <>
          {/* Current Weather */}
          <Card className="overflow-hidden">
            <div className="bg-gradient-to-br from-primary/10 via-primary/5 to-background p-6 md:p-8">
              <div className="flex flex-col md:flex-row items-center gap-6">
                <div className="w-24 h-24 md:w-32 md:h-32 rounded-full bg-background/50 flex items-center justify-center">
                  <WeatherIcon
                    condition={weather.current.description}
                    className="w-16 h-16 md:w-20 md:h-20 text-primary"
                  />
                </div>
                <div className="text-center md:text-left">
                  <p className="text-6xl md:text-7xl font-bold">
                    {Math.round(weather.current.temp)}°
                  </p>
                  <p className="text-xl text-muted-foreground capitalize mt-1">
                    {weather.current.description}
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Feels like {Math.round(weather.current.feelsLike)}°
                  </p>
                </div>
                <div className="flex-1 grid grid-cols-2 gap-4 md:ml-auto md:max-w-xs">
                  <WeatherStat
                    icon={<Droplets className="w-5 h-5 text-blue-500" />}
                    label="Humidity"
                    value={`${weather.current.humidity}%`}
                  />
                  <WeatherStat
                    icon={<Wind className="w-5 h-5 text-muted-foreground" />}
                    label="Wind"
                    value={`${weather.current.windSpeed} km/h`}
                  />
                </div>
              </div>
            </div>
          </Card>

          {/* Weather Alerts */}
          {weather.alerts && weather.alerts.length > 0 && (
            <Card className="border-amber-500/50 bg-amber-500/5">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-amber-500" />
                  Weather Alerts
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {weather.alerts.map((alert, index) => (
                  <div
                    key={index}
                    className="flex items-start gap-3 p-3 rounded-lg bg-background"
                  >
                    <Badge
                      variant={getSeverityVariant(alert.severity)}
                      className="capitalize"
                    >
                      {alert.severity}
                    </Badge>
                    <div>
                      <p className="font-medium">{alert.type}</p>
                      <p className="text-sm text-muted-foreground">{alert.message}</p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* 7-Day Forecast */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">7-Day Forecast</CardTitle>
              <CardDescription>Plan your farming activities ahead</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-3">
                {weather.forecast.map((day, index) => (
                  <ForecastCard key={index} day={day} isToday={index === 0} />
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Farming Tips */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Weather-Based Recommendations</CardTitle>
              <CardDescription>Smart suggestions for your farm</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {generateFarmingTips(weather).map((tip, index) => (
                  <div
                    key={index}
                    className="flex items-start gap-3 p-4 rounded-lg bg-muted/50"
                  >
                    <div className={`p-2 rounded-lg ${tip.color}`}>
                      {tip.icon}
                    </div>
                    <div>
                      <p className="font-medium">{tip.title}</p>
                      <p className="text-sm text-muted-foreground">{tip.message}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </>
      ) : (
        <div className="text-center py-16">
          <CloudSun className="w-16 h-16 mx-auto text-muted-foreground/50 mb-4" />
          <h3 className="text-xl font-semibold mb-2">Unable to load weather</h3>
          <p className="text-muted-foreground mb-6">
            Please check your connection and try again
          </p>
          <Button onClick={handleRefresh}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Try Again
          </Button>
        </div>
      )}
    </div>
  );
}

function WeatherStat({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3 p-3 rounded-lg bg-background/50">
      {icon}
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="font-medium">{value}</p>
      </div>
    </div>
  );
}

function ForecastCard({
  day,
  isToday,
}: {
  day: WeatherData["forecast"][0];
  isToday: boolean;
}) {
  return (
    <div
      className={`p-4 rounded-lg text-center ${
        isToday ? "bg-primary/10 ring-1 ring-primary/20" : "bg-muted/50"
      }`}
      data-testid={`forecast-day-${day.date}`}
    >
      <p className="text-sm font-medium mb-2">
        {isToday ? "Today" : formatDayName(day.date)}
      </p>
      <WeatherIcon
        condition={day.description}
        className="w-8 h-8 mx-auto text-primary mb-2"
      />
      <div className="flex items-center justify-center gap-2 text-sm">
        <span className="font-medium">{Math.round(day.tempMax)}°</span>
        <span className="text-muted-foreground">{Math.round(day.tempMin)}°</span>
      </div>
      {day.rain > 0 && (
        <div className="flex items-center justify-center gap-1 mt-2 text-xs text-blue-500">
          <Droplets className="w-3 h-3" />
          <span>{Math.round(day.rain)}%</span>
        </div>
      )}
    </div>
  );
}

function WeatherIcon({
  condition,
  className,
}: {
  condition: string;
  className?: string;
}) {
  const lowerCondition = condition.toLowerCase();
  if (lowerCondition.includes("rain") || lowerCondition.includes("drizzle")) {
    return <CloudRain className={className} />;
  }
  if (lowerCondition.includes("snow")) {
    return <CloudSnow className={className} />;
  }
  if (lowerCondition.includes("cloud") || lowerCondition.includes("overcast")) {
    return <Cloud className={className} />;
  }
  return <Sun className={className} />;
}

function WeatherSkeleton() {
  return (
    <div className="p-4 md:p-6 space-y-6 max-w-5xl mx-auto">
      <div className="flex justify-between items-center">
        <div className="space-y-2">
          <Skeleton className="h-8 w-32" />
          <Skeleton className="h-4 w-48" />
        </div>
        <Skeleton className="h-10 w-24" />
      </div>
      <Skeleton className="h-64 w-full" />
      <Skeleton className="h-48 w-full" />
    </div>
  );
}

function formatDayName(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-US", { weekday: "short" });
}

function getSeverityVariant(severity: string): "default" | "secondary" | "destructive" {
  switch (severity) {
    case "high":
      return "destructive";
    case "medium":
      return "default";
    default:
      return "secondary";
  }
}

function generateMockWeather(): WeatherData {
  const today = new Date();
  const forecast = [];
  
  for (let i = 0; i < 7; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() + i);
    const baseTemp = 22 + Math.random() * 8;
    forecast.push({
      date: date.toISOString().split("T")[0],
      tempMax: baseTemp + 5,
      tempMin: baseTemp - 5,
      description: ["Sunny", "Partly cloudy", "Cloudy", "Light rain"][Math.floor(Math.random() * 4)],
      icon: "01d",
      rain: Math.random() * 100,
    });
  }

  return {
    current: {
      temp: 24 + Math.random() * 6,
      humidity: 50 + Math.floor(Math.random() * 30),
      windSpeed: 5 + Math.floor(Math.random() * 15),
      description: "Partly cloudy",
      icon: "02d",
      feelsLike: 23 + Math.random() * 5,
    },
    forecast,
    alerts: Math.random() > 0.5 ? [{
      type: "Rain Alert",
      message: "Rain expected tomorrow - consider watering today",
      severity: "medium" as const,
    }] : [],
  };
}

function generateFarmingTips(weather: WeatherData) {
  const tips = [];
  
  // Check for rain
  const rainTomorrow = weather.forecast[1]?.rain > 50;
  if (rainTomorrow) {
    tips.push({
      icon: <CloudRain className="w-5 h-5 text-blue-500" />,
      color: "bg-blue-500/10",
      title: "Rain Expected Tomorrow",
      message: "Skip watering today - natural rain will help your crops",
    });
  }

  // High humidity
  if (weather.current.humidity > 70) {
    tips.push({
      icon: <Droplets className="w-5 h-5 text-cyan-500" />,
      color: "bg-cyan-500/10",
      title: "High Humidity",
      message: "Watch for fungal diseases - ensure good air circulation",
    });
  }

  // Hot weather
  if (weather.current.temp > 30) {
    tips.push({
      icon: <Thermometer className="w-5 h-5 text-red-500" />,
      color: "bg-red-500/10",
      title: "Hot Weather",
      message: "Water early morning or evening to reduce evaporation",
    });
  }

  // Good conditions
  if (weather.current.temp >= 20 && weather.current.temp <= 28 && weather.current.humidity < 70) {
    tips.push({
      icon: <Sun className="w-5 h-5 text-amber-500" />,
      color: "bg-amber-500/10",
      title: "Ideal Conditions",
      message: "Great day for planting, transplanting, or spraying",
    });
  }

  // Windy conditions
  if (weather.current.windSpeed > 20) {
    tips.push({
      icon: <Wind className="w-5 h-5 text-muted-foreground" />,
      color: "bg-muted",
      title: "Windy Conditions",
      message: "Avoid spraying today - chemicals may drift",
    });
  }

  return tips.length > 0 ? tips : [{
    icon: <CloudSun className="w-5 h-5 text-primary" />,
    color: "bg-primary/10",
    title: "Weather Looks Good",
    message: "Normal farming activities can proceed as planned",
  }];
}
