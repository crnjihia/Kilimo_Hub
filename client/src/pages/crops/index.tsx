import { useState, useEffect } from "react";
import { Link } from "wouter";
import {
  Sprout,
  Plus,
  Search,
  Filter,
  Calendar,
  MapPin,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/lib/auth-context";
import { getCropsByUser } from "@/lib/storage";
import type { Crop } from "@shared/schema";
import { CROP_STATUSES } from "@shared/schema";

export default function CropsPage() {
  const { user } = useAuth();
  const [crops, setCrops] = useState<Crop[]>([]);
  const [filteredCrops, setFilteredCrops] = useState<Crop[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  useEffect(() => {
    if (user) {
      const userCrops = getCropsByUser(user.id);
      setCrops(userCrops);
      setFilteredCrops(userCrops);
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    let result = crops;

    if (searchQuery) {
      result = result.filter(
        (crop) =>
          crop.cropName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          crop.field?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (statusFilter !== "all") {
      result = result.filter((crop) => crop.status === statusFilter);
    }

    setFilteredCrops(result);
  }, [crops, searchQuery, statusFilter]);

  if (isLoading) {
    return <CropsPageSkeleton />;
  }

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">Crop Diary</h1>
          <p className="text-muted-foreground mt-1">
            Manage and track all your crops in one place
          </p>
        </div>
        <Link href="/crops/new">
          <Button data-testid="button-add-crop">
            <Plus className="w-4 h-4 mr-2" />
            Add New Crop
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search crops..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
            data-testid="input-search-crops"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-40" data-testid="select-status-filter">
            <Filter className="w-4 h-4 mr-2" />
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            {CROP_STATUSES.map((status) => (
              <SelectItem key={status} value={status} className="capitalize">
                {status}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Crops Grid */}
      {filteredCrops.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCrops.map((crop) => (
            <CropCard key={crop.id} crop={crop} />
          ))}
        </div>
      ) : (
        <EmptyState hasFilters={searchQuery !== "" || statusFilter !== "all"} />
      )}
    </div>
  );
}

function CropCard({ crop }: { crop: Crop }) {
  return (
    <Link href={`/crops/${crop.id}`}>
      <Card className="hover-elevate cursor-pointer h-full" data-testid={`card-crop-${crop.id}`}>
        <CardContent className="p-5">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
              <Sprout className="w-7 h-7 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-semibold text-lg capitalize truncate">{crop.cropName}</h3>
                <Badge variant={getStatusVariant(crop.status)} className="capitalize flex-shrink-0">
                  {crop.status}
                </Badge>
              </div>

              <div className="mt-3 space-y-2 text-sm text-muted-foreground">
                {crop.field && (
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 flex-shrink-0" />
                    <span className="truncate">{crop.field}</span>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 flex-shrink-0" />
                  <span>Planted: {formatDate(crop.plantingDate)}</span>
                </div>
                {crop.expectedHarvestDate && (
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 flex-shrink-0" />
                    <span>Harvest: {formatDate(crop.expectedHarvestDate)}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

function EmptyState({ hasFilters }: { hasFilters: boolean }) {
  return (
    <div className="text-center py-16">
      <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-muted mb-6">
        <Sprout className="w-10 h-10 text-muted-foreground" />
      </div>
      <h3 className="text-xl font-semibold mb-2">
        {hasFilters ? "No crops found" : "No crops yet"}
      </h3>
      <p className="text-muted-foreground mb-6 max-w-md mx-auto">
        {hasFilters
          ? "Try adjusting your search or filter to find what you're looking for"
          : "Start tracking your farming journey by adding your first crop"}
      </p>
      {!hasFilters && (
        <Link href="/crops/new">
          <Button data-testid="button-add-first-crop">
            <Plus className="w-4 h-4 mr-2" />
            Add Your First Crop
          </Button>
        </Link>
      )}
    </div>
  );
}

function CropsPageSkeleton() {
  return (
    <div className="p-4 md:p-6 space-y-6 max-w-7xl mx-auto">
      <div className="space-y-2">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 w-64" />
      </div>
      <div className="flex gap-3">
        <Skeleton className="h-10 flex-1" />
        <Skeleton className="h-10 w-40" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <Skeleton key={i} className="h-40" />
        ))}
      </div>
    </div>
  );
}

function formatDate(date: Date | string): string {
  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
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
