import { useState, useEffect } from "react";
import {
  BarChart3,
  TrendingUp,
  DollarSign,
  Sprout,
  Droplets,
  Calendar,
  PieChart,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuth } from "@/lib/auth-context";
import {
  getCropsByUser,
  getActivitiesByUser,
  getUserStats,
} from "@/lib/storage";
import type { Crop, Activity } from "@shared/schema";
import { ACTIVITY_TYPES } from "@shared/schema";

export default function ReportsPage() {
  const { user } = useAuth();
  const [crops, setCrops] = useState<Crop[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [stats, setStats] = useState<ReturnType<typeof getUserStats> | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [timeRange, setTimeRange] = useState<string>("all");

  useEffect(() => {
    if (user) {
      const userCrops = getCropsByUser(user.id);
      const userActivities = getActivitiesByUser(user.id);
      const userStats = getUserStats(user.id);

      setCrops(userCrops);
      setActivities(userActivities);
      setStats(userStats);
      setIsLoading(false);
    }
  }, [user]);

  const getFilteredData = () => {
    if (timeRange === "all") {
      return { crops, activities };
    }

    const now = new Date();
    let startDate: Date;

    switch (timeRange) {
      case "week":
        startDate = new Date(now.setDate(now.getDate() - 7));
        break;
      case "month":
        startDate = new Date(now.setMonth(now.getMonth() - 1));
        break;
      case "quarter":
        startDate = new Date(now.setMonth(now.getMonth() - 3));
        break;
      default:
        return { crops, activities };
    }

    const filteredCrops = crops.filter(
      (c) => new Date(c.createdAt) >= startDate
    );
    const filteredActivities = activities.filter(
      (a) => new Date(a.date) >= startDate
    );

    return { crops: filteredCrops, activities: filteredActivities };
  };

  const { crops: filteredCrops, activities: filteredActivities } = getFilteredData();

  const totalCost = filteredActivities.reduce(
    (sum, a) => sum + (parseFloat(a.cost?.toString() || "0") || 0),
    0
  );

  const activityBreakdown = ACTIVITY_TYPES.reduce((acc, type) => {
    acc[type] = filteredActivities.filter((a) => a.activityType === type).length;
    return acc;
  }, {} as Record<string, number>);

  const maxActivityCount = Math.max(...Object.values(activityBreakdown), 1);

  const cropsByStatus = {
    planted: filteredCrops.filter((c) => c.status === "planted").length,
    growing: filteredCrops.filter((c) => c.status === "growing").length,
    harvested: filteredCrops.filter((c) => c.status === "harvested").length,
  };

  const costByActivity = ACTIVITY_TYPES.reduce((acc, type) => {
    acc[type] = filteredActivities
      .filter((a) => a.activityType === type)
      .reduce((sum, a) => sum + (parseFloat(a.cost?.toString() || "0") || 0), 0);
    return acc;
  }, {} as Record<string, number>);

  if (isLoading) {
    return <ReportsSkeleton />;
  }

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">Reports</h1>
          <p className="text-muted-foreground mt-1">
            Insights and analytics for your farm
          </p>
        </div>
        <Select value={timeRange} onValueChange={setTimeRange}>
          <SelectTrigger className="w-40" data-testid="select-time-range">
            <Calendar className="w-4 h-4 mr-2" />
            <SelectValue placeholder="Time range" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="week">Last Week</SelectItem>
            <SelectItem value="month">Last Month</SelectItem>
            <SelectItem value="quarter">Last 3 Months</SelectItem>
            <SelectItem value="all">All Time</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          icon={<Sprout className="w-5 h-5" />}
          label="Total Crops"
          value={filteredCrops.length}
          color="text-primary"
          bgColor="bg-primary/10"
        />
        <StatCard
          icon={<Droplets className="w-5 h-5" />}
          label="Activities"
          value={filteredActivities.length}
          color="text-blue-500"
          bgColor="bg-blue-500/10"
        />
        <StatCard
          icon={<DollarSign className="w-5 h-5" />}
          label="Total Cost"
          value={`$${totalCost.toFixed(0)}`}
          color="text-green-500"
          bgColor="bg-green-500/10"
        />
        <StatCard
          icon={<TrendingUp className="w-5 h-5" />}
          label="Harvested"
          value={cropsByStatus.harvested}
          color="text-amber-500"
          bgColor="bg-amber-500/10"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Crop Status Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <PieChart className="w-5 h-5" />
              Crop Status
            </CardTitle>
            <CardDescription>Distribution of crops by status</CardDescription>
          </CardHeader>
          <CardContent>
            {filteredCrops.length > 0 ? (
              <div className="space-y-4">
                <StatusBar
                  label="Planted"
                  count={cropsByStatus.planted}
                  total={filteredCrops.length}
                  color="bg-amber-500"
                />
                <StatusBar
                  label="Growing"
                  count={cropsByStatus.growing}
                  total={filteredCrops.length}
                  color="bg-primary"
                />
                <StatusBar
                  label="Harvested"
                  count={cropsByStatus.harvested}
                  total={filteredCrops.length}
                  color="bg-green-600"
                />
              </div>
            ) : (
              <EmptyChart message="No crop data available" />
            )}
          </CardContent>
        </Card>

        {/* Activity Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              Activity Breakdown
            </CardTitle>
            <CardDescription>Number of activities by type</CardDescription>
          </CardHeader>
          <CardContent>
            {filteredActivities.length > 0 ? (
              <div className="space-y-3">
                {ACTIVITY_TYPES.map((type) => (
                  <ActivityBar
                    key={type}
                    type={type}
                    count={activityBreakdown[type]}
                    max={maxActivityCount}
                  />
                ))}
              </div>
            ) : (
              <EmptyChart message="No activities recorded" />
            )}
          </CardContent>
        </Card>

        {/* Cost by Activity */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <DollarSign className="w-5 h-5" />
              Cost by Activity Type
            </CardTitle>
            <CardDescription>Spending breakdown by activity</CardDescription>
          </CardHeader>
          <CardContent>
            {totalCost > 0 ? (
              <div className="space-y-3">
                {ACTIVITY_TYPES.filter((type) => costByActivity[type] > 0).map((type) => (
                  <div
                    key={type}
                    className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                  >
                    <span className="capitalize font-medium">{type}</span>
                    <Badge variant="outline">${costByActivity[type].toFixed(2)}</Badge>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyChart message="No cost data recorded" />
            )}
          </CardContent>
        </Card>

        {/* Recent Crops */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Sprout className="w-5 h-5" />
              Recent Crops
            </CardTitle>
            <CardDescription>Your latest farming activities</CardDescription>
          </CardHeader>
          <CardContent>
            {filteredCrops.length > 0 ? (
              <div className="space-y-3">
                {filteredCrops.slice(0, 5).map((crop) => (
                  <div
                    key={crop.id}
                    className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                    data-testid={`report-crop-${crop.id}`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <Sprout className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium capitalize">{crop.cropName}</p>
                        <p className="text-xs text-muted-foreground">
                          {crop.field || "No field"}
                        </p>
                      </div>
                    </div>
                    <Badge
                      variant={getStatusVariant(crop.status)}
                      className="capitalize"
                    >
                      {crop.status}
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyChart message="No crops recorded" />
            )}
          </CardContent>
        </Card>
      </div>

      {/* Season Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Season Summary</CardTitle>
          <CardDescription>Overview of your farming season</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <SummaryItem
              label="Crops Started"
              value={filteredCrops.length}
              subtext="Total crops planted"
            />
            <SummaryItem
              label="Activities Logged"
              value={filteredActivities.length}
              subtext="Farming tasks completed"
            />
            <SummaryItem
              label="Total Investment"
              value={`$${totalCost.toFixed(0)}`}
              subtext="Money spent on farming"
            />
            <SummaryItem
              label="Success Rate"
              value={`${filteredCrops.length > 0 ? Math.round((cropsByStatus.harvested / filteredCrops.length) * 100) : 0}%`}
              subtext="Crops successfully harvested"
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
  bgColor,
}: {
  icon: React.ReactNode;
  label: string;
  value: number | string;
  color: string;
  bgColor: string;
}) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${bgColor}`}>
            <div className={color}>{icon}</div>
          </div>
          <div>
            <p className="text-2xl font-bold">{value}</p>
            <p className="text-xs text-muted-foreground">{label}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function StatusBar({
  label,
  count,
  total,
  color,
}: {
  label: string;
  count: number;
  total: number;
  color: string;
}) {
  const percentage = total > 0 ? (count / total) * 100 : 0;
  
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium">{label}</span>
        <span className="text-muted-foreground">{count} ({Math.round(percentage)}%)</span>
      </div>
      <div className="h-2 rounded-full bg-muted overflow-hidden">
        <div
          className={`h-full rounded-full ${color} transition-all duration-500`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

function ActivityBar({
  type,
  count,
  max,
}: {
  type: string;
  count: number;
  max: number;
}) {
  const percentage = max > 0 ? (count / max) * 100 : 0;
  
  return (
    <div className="flex items-center gap-3">
      <span className="w-24 text-sm capitalize truncate">{type}</span>
      <div className="flex-1 h-6 rounded bg-muted overflow-hidden">
        <div
          className="h-full rounded bg-primary/80 transition-all duration-500 flex items-center justify-end pr-2"
          style={{ width: `${Math.max(percentage, count > 0 ? 15 : 0)}%` }}
        >
          {count > 0 && (
            <span className="text-xs text-primary-foreground font-medium">{count}</span>
          )}
        </div>
      </div>
    </div>
  );
}

function SummaryItem({
  label,
  value,
  subtext,
}: {
  label: string;
  value: string | number;
  subtext: string;
}) {
  return (
    <div className="text-center p-4 rounded-lg bg-muted/50">
      <p className="text-3xl font-bold mb-1">{value}</p>
      <p className="font-medium text-sm">{label}</p>
      <p className="text-xs text-muted-foreground mt-1">{subtext}</p>
    </div>
  );
}

function EmptyChart({ message }: { message: string }) {
  return (
    <div className="text-center py-8 text-muted-foreground">
      <BarChart3 className="w-12 h-12 mx-auto mb-3 opacity-50" />
      <p>{message}</p>
    </div>
  );
}

function ReportsSkeleton() {
  return (
    <div className="p-4 md:p-6 space-y-6 max-w-6xl mx-auto">
      <div className="flex justify-between items-center">
        <div className="space-y-2">
          <Skeleton className="h-8 w-32" />
          <Skeleton className="h-4 w-48" />
        </div>
        <Skeleton className="h-10 w-40" />
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="h-24" />
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="h-64" />
        ))}
      </div>
    </div>
  );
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
