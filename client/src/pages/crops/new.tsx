import { useState } from "react";
import { Link, useLocation } from "wouter";
import { ArrowLeft, Loader2, Sprout } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth-context";
import { saveCrop, generateId, saveReminder } from "@/lib/storage";
import { COMMON_CROPS, CROP_STATUSES } from "@shared/schema";

const newCropSchema = z.object({
  cropName: z.string().min(1, "Crop name is required"),
  field: z.string().optional(),
  plantingDate: z.string().min(1, "Planting date is required"),
  expectedHarvestDate: z.string().optional(),
  status: z.string().min(1, "Status is required"),
  notes: z.string().optional(),
});

type NewCropInput = z.infer<typeof newCropSchema>;

export default function NewCropPage() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<NewCropInput>({
    resolver: zodResolver(newCropSchema),
    defaultValues: {
      cropName: "",
      field: "",
      plantingDate: new Date().toISOString().split("T")[0],
      expectedHarvestDate: "",
      status: "planted",
      notes: "",
    },
  });

  async function onSubmit(data: NewCropInput) {
    if (!user) return;

    setIsLoading(true);
    try {
      const newCrop = saveCrop({
        id: generateId(),
        userId: user.id,
        cropName: data.cropName,
        field: data.field || null,
        plantingDate: new Date(data.plantingDate),
        expectedHarvestDate: data.expectedHarvestDate ? new Date(data.expectedHarvestDate) : null,
        status: data.status,
        notes: data.notes || null,
        createdAt: new Date(),
      });

      // Create a reminder for expected harvest date if provided
      if (data.expectedHarvestDate) {
        const harvestDate = new Date(data.expectedHarvestDate);
        const reminderDate = new Date(harvestDate);
        reminderDate.setDate(reminderDate.getDate() - 7); // 1 week before harvest

        if (reminderDate > new Date()) {
          saveReminder({
            id: generateId(),
            userId: user.id,
            message: `${data.cropName} harvest is approaching in 1 week`,
            dueDate: reminderDate,
            status: "pending",
            type: "schedule",
            createdAt: new Date(),
          });
        }
      }

      toast({
        title: "Crop added!",
        description: `${data.cropName} has been added to your farm diary.`,
      });
      setLocation(`/crops/${newCrop.id}`);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to add crop. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="p-4 md:p-6 max-w-2xl mx-auto">
      {/* Back Link */}
      <Link href="/crops" className="inline-flex items-center text-muted-foreground mb-6 hover-elevate rounded-md px-2 py-1">
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to crops
      </Link>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
              <Sprout className="w-6 h-6 text-primary" />
            </div>
            <div>
              <CardTitle>Add New Crop</CardTitle>
              <CardDescription>Record a new crop in your farm diary</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="cropName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Crop Name</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-crop-name">
                          <SelectValue placeholder="Select or enter crop name" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {COMMON_CROPS.map((crop) => (
                          <SelectItem key={crop} value={crop} className="capitalize">
                            {crop}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormDescription>
                      Choose from common crops or type your own
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="field"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Field / Plot (Optional)</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g., North Field, Plot A"
                        data-testid="input-field"
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      Identify where this crop is planted
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="plantingDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Planting Date</FormLabel>
                      <FormControl>
                        <Input
                          type="date"
                          data-testid="input-planting-date"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="expectedHarvestDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Expected Harvest Date (Optional)</FormLabel>
                      <FormControl>
                        <Input
                          type="date"
                          data-testid="input-harvest-date"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-status">
                          <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {CROP_STATUSES.map((status) => (
                          <SelectItem key={status} value={status} className="capitalize">
                            {status}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Notes (Optional)</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Any additional notes about this crop..."
                        className="min-h-[100px]"
                        data-testid="input-notes"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex flex-col-reverse sm:flex-row gap-3 pt-4">
                <Link href="/crops" className="flex-1">
                  <Button type="button" variant="outline" className="w-full">
                    Cancel
                  </Button>
                </Link>
                <Button
                  type="submit"
                  className="flex-1"
                  disabled={isLoading}
                  data-testid="button-save-crop"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    "Add Crop"
                  )}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
