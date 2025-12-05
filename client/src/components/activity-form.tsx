import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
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
} from "@/components/ui/form";
import { saveActivity, generateId } from "@/lib/storage";
import { ACTIVITY_TYPES, type Activity } from "@shared/schema";

const activitySchema = z.object({
  activityType: z.string().min(1, "Activity type is required"),
  date: z.string().min(1, "Date is required"),
  cost: z.string().optional(),
  notes: z.string().optional(),
});

type ActivityInput = z.infer<typeof activitySchema>;

interface ActivityFormProps {
  cropId: string;
  userId: string;
  onSave: (activity: Activity) => void;
  onCancel: () => void;
}

export function ActivityForm({ cropId, userId, onSave, onCancel }: ActivityFormProps) {
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<ActivityInput>({
    resolver: zodResolver(activitySchema),
    defaultValues: {
      activityType: "",
      date: new Date().toISOString().split("T")[0],
      cost: "",
      notes: "",
    },
  });

  async function onSubmit(data: ActivityInput) {
    setIsLoading(true);
    try {
      const newActivity = saveActivity({
        id: generateId(),
        cropId,
        userId,
        activityType: data.activityType,
        date: new Date(data.date),
        cost: data.cost ? data.cost : null,
        notes: data.notes || null,
        photoUrl: null,
        createdAt: new Date(),
      });
      onSave(newActivity);
    } catch (error) {
      console.error("Failed to save activity:", error);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="activityType"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Activity Type</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger data-testid="select-activity-type">
                    <SelectValue placeholder="Select activity type" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {ACTIVITY_TYPES.map((type) => (
                    <SelectItem key={type} value={type} className="capitalize">
                      {type}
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
          name="date"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Date</FormLabel>
              <FormControl>
                <Input type="date" data-testid="input-activity-date" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="cost"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Cost (Optional)</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  data-testid="input-activity-cost"
                  {...field}
                />
              </FormControl>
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
                  placeholder="Any notes about this activity..."
                  className="min-h-[80px]"
                  data-testid="input-activity-notes"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex gap-3 pt-2">
          <Button
            type="button"
            variant="outline"
            className="flex-1"
            onClick={onCancel}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            className="flex-1"
            disabled={isLoading}
            data-testid="button-save-activity"
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              "Save Activity"
            )}
          </Button>
        </div>
      </form>
    </Form>
  );
}
