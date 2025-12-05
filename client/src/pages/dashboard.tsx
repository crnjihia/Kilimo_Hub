import { useState, useEffect } from "react";
import { Link } from "wouter";
import {
  Sprout,
  CloudSun,
  Droplets,
  Bell,
  Plus,
  ArrowRight,
  Sun,
  Cloud,
  CloudRain,
  Wind,
  Thermometer,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/lib/auth-context";
import {
  getCropsByUser,
  getPendingReminders,
  getUserStats,
  getWeather,
  isWeatherFresh,
} from "@/lib/storage";
import type { Crop, Reminder, WeatherData } from "@shared/schema";

export default function DashboardPage() {
  const { user } = useAuth();
  const [crops, setCrops] = useState<Crop[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [stats, setStats] = useState<ReturnType<typeof getUserStats> | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user) {
      const userCrops = getCropsByUser(user.id);
      const userReminders = getPendingReminders(user.id);
      const userStats = getUserStats(user.id);
      const cachedWeather = getWeather();

      setCrops(userCrops.slice(0, 3));
      setReminders(userReminders.slice(0, 3));
      setStats(userStats);

      if (cachedWeather && isWeatherFresh()) {
        setWeather(cachedWeather);
      }

      setIsLoading(false);
    }
  }, [user]);

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-7xl mx-auto">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">
            Good {getGreeting()}, {user?.name?.split(" ")[0] || "Farmer"}!
          </h1>
          <p className="text-muted-foreground mt-1">
            Here's what's happening on your farm today
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/crops/new">
            <Button data-testid="button-add-crop">
              <Plus className="w-4 h-4 mr-2" />
              Add Crop
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          icon={<Sprout className="w-5 h-5" />}
          label="Active Crops"
          value={stats?.activeCrops || 0}
          color="text-primary"
        />
        <StatCard
          icon={<Droplets className="w-5 h-5" />}
          label="Total Activities"
          value={stats?.totalActivities || 0}
          color="text-blue-500"
        />
        <StatCard
          icon={<Bell className="w-5 h-5" />}
          label="Pending Tasks"
          value={stats?.pendingReminders || 0}
          color="text-amber-500"
        />
        <StatCard
          icon={<Thermometer className="w-5 h-5" />}
          label="Harvested"
          value={stats?.harvestedCrops || 0}
          color="text-green-600"
        />
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Weather Card */}
        <Card className="lg:col-span-1">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <CardTitle className="text-lg">Weather</CardTitle>
            <Link href="/weather">
              <Button variant="ghost" size="sm" data-testid="link-weather-more">
                View all <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {weather ? (
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                    <WeatherIcon condition={weather.current.description} className="w-8 h-8 text-primary" />
                  </div>
                  <div>
                    <p className="text-4xl font-bold">{Math.round(weather.current.temp)}°</p>
                    <p className="text-muted-foreground capitalize">{weather.current.description}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="flex items-center gap-2">
                    <Droplets className="w-4 h-4 text-blue-500" />
                    <span>{weather.current.humidity}% humidity</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Wind className="w-4 h-4 text-muted-foreground" />
                    <span>{weather.current.windSpeed} km/h</span>
                  </div>
                </div>
                {weather.alerts && weather.alerts.length > 0 && (
                  <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20">
                    <p className="text-sm font-medium text-amber-600 dark:text-amber-400">
                      {weather.alerts[0].message}
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-8">
                <CloudSun className="w-12 h-12 mx-auto text-muted-foreground/50 mb-3" />
                <p className="text-muted-foreground">No weather data available</p>
                <Link href="/weather">
                  <Button variant="outline" size="sm" className="mt-3">
                    Check Weather
                  </Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Today's Reminders */}
        <Card className="lg:col-span-1">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <CardTitle className="text-lg">Today's Tasks</CardTitle>
            <Link href="/reminders">
              <Button variant="ghost" size="sm" data-testid="link-reminders-more">
                View all <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {reminders.length > 0 ? (
              <div className="space-y-3">
                {reminders.map((reminder) => (
                  <div
                    key={reminder.id}
                    className="flex items-start gap-3 p-3 rounded-lg bg-muted/50"
                    data-testid={`reminder-item-${reminder.id}`}
                  >
                    <Bell className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{reminder.message}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(reminder.dueDate)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Bell className="w-12 h-12 mx-auto text-muted-foreground/50 mb-3" />
                <p className="text-muted-foreground">No pending tasks</p>
                <p className="text-xs text-muted-foreground mt-1">Your reminders will appear here</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Active Crops */}
        <Card className="lg:col-span-1">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <CardTitle className="text-lg">Active Crops</CardTitle>
            <Link href="/crops">
              <Button variant="ghost" size="sm" data-testid="link-crops-more">
                View all <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {crops.length > 0 ? (
              <div className="space-y-3">
                {crops.map((crop) => (
                  <Link href={`/crops/${crop.id}`} key={crop.id}>
                    <div
                      className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 hover-elevate cursor-pointer"
                      data-testid={`crop-item-${crop.id}`}
                    >
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <Sprout className="w-5 h-5 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium capitalize truncate">{crop.cropName}</p>
                        <p className="text-xs text-muted-foreground">
                          {crop.field || "No field specified"}
                        </p>
                      </div>
                      <Badge variant={getStatusVariant(crop.status)} className="capitalize">
                        {crop.status}
                      </Badge>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Sprout className="w-12 h-12 mx-auto text-muted-foreground/50 mb-3" />
                <p className="text-muted-foreground">No crops yet</p>
                <Link href="/crops/new">
                  <Button variant="outline" size="sm" className="mt-3">
                    Add your first crop
                  </Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Quick Actions</CardTitle>
          <CardDescription>Common tasks you might want to do</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <QuickActionButton
              icon={<Plus className="w-5 h-5" />}
              label="Add Crop"
              href="/crops/new"
            />
            <QuickActionButton
              icon={<Droplets className="w-5 h-5" />}
              label="Log Activity"
              href="/crops"
            />
            <QuickActionButton
              icon={<CloudSun className="w-5 h-5" />}
              label="Check Weather"
              href="/weather"
            />
            <QuickActionButton
              icon={<BarChart3 className="w-5 h-5" />}
              label="View Reports"
              href="/reports"
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  color: string;
}) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center gap-3">
          <div className={`${color}`}>{icon}</div>
          <div>
            <p className="text-2xl font-bold">{value}</p>
            <p className="text-xs text-muted-foreground">{label}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function QuickActionButton({
  icon,
  label,
  href,
}: {
  icon: React.ReactNode;
  label: string;
  href: string;
}) {
  return (
    <Link href={href}>
      <Button
        variant="outline"
        className="w-full h-auto py-4 flex flex-col gap-2"
        data-testid={`quick-action-${label.toLowerCase().replace(/\s/g, "-")}`}
      >
        {icon}
        <span className="text-sm">{label}</span>
      </Button>
    </Link>
  );
}

function WeatherIcon({ condition, className }: { condition: string; className?: string }) {
  const lowerCondition = condition.toLowerCase();
  if (lowerCondition.includes("rain") || lowerCondition.includes("drizzle")) {
    return <CloudRain className={className} />;
  }
  if (lowerCondition.includes("cloud")) {
    return <Cloud className={className} />;
  }
  return <Sun className={className} />;
}

function DashboardSkeleton() {
  return (
    <div className="p-4 md:p-6 space-y-6 max-w-7xl mx-auto">
      <div className="space-y-2">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-48" />
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="h-24 w-full" />
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-64 w-full" />
        ))}
      </div>
    </div>
  );
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "morning";
  if (hour < 17) return "afternoon";
  return "evening";
}

function formatDate(date: Date | string): string {
  const d = new Date(date);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function getStatusVariant(status: string): "default" | "secondary" | "outline" {
  switch (status) {
    case "growing":
      return "default";
    case "harvested":
      return "secondary";
    default:
      return "outline";
  }
}

import { BarChart3 } from "lucide-react";
