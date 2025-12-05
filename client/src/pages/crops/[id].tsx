import { useState, useEffect } from "react";
import { Link, useParams, useLocation } from "wouter";
import {
  ArrowLeft,
  Sprout,
  Calendar,
  MapPin,
  Droplets,
  Trash2,
  Edit,
  Plus,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth-context";
import {
  getCropById,
  getActivitiesByCrop,
  deleteCrop,
  saveCrop,
  saveActivity,
  generateId,
} from "@/lib/storage";
import type { Crop, Activity } from "@shared/schema";
import { ACTIVITY_TYPES, CROP_STATUSES } from "@shared/schema";
import { ActivityForm } from "@/components/activity-form";

export default function CropDetailPage() {
  const params = useParams();
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const [crop, setCrop] = useState<Crop | null>(null);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isActivityDialogOpen, setIsActivityDialogOpen] = useState(false);

  const cropId = params.id;

  useEffect(() => {
    if (cropId) {
      const foundCrop = getCropById(cropId);
      if (foundCrop) {
        setCrop(foundCrop);
        const cropActivities = getActivitiesByCrop(cropId);
        // Sort by date, newest first
        setActivities(
          cropActivities.sort(
            (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
          )
        );
      }
      setIsLoading(false);
    }
  }, [cropId]);

  const handleStatusChange = (newStatus: string) => {
    if (!crop) return;
    const updatedCrop = { ...crop, status: newStatus };
    saveCrop(updatedCrop);
    setCrop(updatedCrop);
    toast({
      title: "Status updated",
      description: `Crop status changed to ${newStatus}`,
    });
  };

  const handleDelete = async () => {
    if (!crop) return;
    setIsDeleting(true);
    try {
      deleteCrop(crop.id);
      toast({
        title: "Crop deleted",
        description: "The crop and its activities have been removed.",
      });
      setLocation("/crops");
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete crop. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const handleActivitySaved = (activity: Activity) => {
    setActivities((prev) =>
      [activity, ...prev].sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
      )
    );
    setIsActivityDialogOpen(false);
    toast({
      title: "Activity logged",
      description: `${activity.activityType} has been recorded.`,
    });
  };

  if (isLoading) {
    return <CropDetailSkeleton />;
  }

  if (!crop) {
    return (
      <div className="p-4 md:p-6 max-w-4xl mx-auto">
        <div className="text-center py-16">
          <AlertCircle className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
          <h2 className="text-xl font-semibold mb-2">Crop not found</h2>
          <p className="text-muted-foreground mb-6">
            The crop you're looking for doesn't exist or has been deleted.
          </p>
          <Link href="/crops">
            <Button>Back to Crops</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto space-y-6">
      {/* Back Link */}
      <Link href="/crops" className="inline-flex items-center text-muted-foreground hover-elevate rounded-md px-2 py-1">
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to crops
      </Link>

      {/* Crop Header */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row md:items-start gap-6">
            <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
              <Sprout className="w-10 h-10 text-primary" />
            </div>
            <div className="flex-1">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                <div>
                  <h1 className="text-2xl md:text-3xl font-bold capitalize">
                    {crop.cropName}
                  </h1>
                  <div className="flex items-center gap-2 mt-2">
                    <Badge
                      variant={getStatusVariant(crop.status)}
                      className="capitalize"
                    >
                      {crop.status}
                    </Badge>
                    {crop.field && (
                      <span className="text-sm text-muted-foreground flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {crop.field}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex gap-2">
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="outline" size="icon" data-testid="button-delete-crop">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete this crop?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This will permanently delete {crop.cropName} and all its recorded activities. This action cannot be undone.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={handleDelete}
                          className="bg-destructive text-destructive-foreground"
                        >
                          {isDeleting ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            "Delete"
                          )}
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
                <InfoItem
                  icon={<Calendar className="w-4 h-4" />}
                  label="Planted"
                  value={formatDate(crop.plantingDate)}
                />
                {crop.expectedHarvestDate && (
                  <InfoItem
                    icon={<Calendar className="w-4 h-4" />}
                    label="Expected Harvest"
                    value={formatDate(crop.expectedHarvestDate)}
                  />
                )}
                <InfoItem
                  icon={<Droplets className="w-4 h-4" />}
                  label="Activities"
                  value={activities.length.toString()}
                />
              </div>

              {crop.notes && (
                <div className="mt-6 p-4 rounded-lg bg-muted/50">
                  <p className="text-sm text-muted-foreground">{crop.notes}</p>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Status Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Update Status</CardTitle>
          <CardDescription>Change the crop's growth status</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {CROP_STATUSES.map((status) => (
              <Button
                key={status}
                variant={crop.status === status ? "default" : "outline"}
                onClick={() => handleStatusChange(status)}
                className="capitalize"
                data-testid={`button-status-${status}`}
              >
                {status}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Activity Timeline */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-4">
          <div>
            <CardTitle className="text-lg">Activity Timeline</CardTitle>
            <CardDescription>Record of all activities for this crop</CardDescription>
          </div>
          <Dialog open={isActivityDialogOpen} onOpenChange={setIsActivityDialogOpen}>
            <DialogTrigger asChild>
              <Button data-testid="button-add-activity">
                <Plus className="w-4 h-4 mr-2" />
                Add Activity
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>Log Activity</DialogTitle>
                <DialogDescription>
                  Record a new activity for {crop.cropName}
                </DialogDescription>
              </DialogHeader>
              <ActivityForm
                cropId={crop.id}
                userId={user?.id || ""}
                onSave={handleActivitySaved}
                onCancel={() => setIsActivityDialogOpen(false)}
              />
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent>
          {activities.length > 0 ? (
            <div className="relative">
              {/* Timeline line */}
              <div className="absolute left-5 top-0 bottom-0 w-0.5 bg-border" />

              <div className="space-y-6">
                {activities.map((activity, index) => (
                  <div
                    key={activity.id}
                    className="relative pl-12"
                    data-testid={`activity-item-${activity.id}`}
                  >
                    {/* Timeline dot */}
                    <div className="absolute left-3 top-1 w-4 h-4 rounded-full bg-primary border-4 border-background" />

                    <div className="p-4 rounded-lg bg-muted/50">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-medium capitalize">{activity.activityType}</p>
                          <p className="text-sm text-muted-foreground">
                            {formatDate(activity.date)}
                          </p>
                        </div>
                        {activity.cost && parseFloat(activity.cost.toString()) > 0 && (
                          <Badge variant="outline">
                            ${parseFloat(activity.cost.toString()).toFixed(2)}
                          </Badge>
                        )}
                      </div>
                      {activity.notes && (
                        <p className="text-sm text-muted-foreground mt-2">{activity.notes}</p>
                      )}
                      {activity.photoUrl && (
                        <img
                          src={activity.photoUrl}
                          alt={`${activity.activityType} photo`}
                          className="mt-3 rounded-lg max-h-48 object-cover"
                        />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center py-12">
              <Droplets className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" />
              <p className="text-muted-foreground mb-2">No activities recorded yet</p>
              <p className="text-sm text-muted-foreground">
                Start logging activities like irrigation, fertilization, and more
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function InfoItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-2">
      <div className="text-muted-foreground">{icon}</div>
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-sm font-medium">{value}</p>
      </div>
    </div>
  );
}

function CropDetailSkeleton() {
  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto space-y-6">
      <Skeleton className="h-5 w-32" />
      <Skeleton className="h-48 w-full" />
      <Skeleton className="h-32 w-full" />
      <Skeleton className="h-64 w-full" />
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
