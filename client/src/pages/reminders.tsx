import { useState, useEffect } from "react";
import {
  Bell,
  Plus,
  Check,
  Clock,
  Trash2,
  Calendar,
  CloudRain,
  Sprout,
  Filter,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth-context";
import {
  getRemindersByUser,
  saveReminder,
  updateReminderStatus,
  deleteReminder,
  generateId,
} from "@/lib/storage";
import type { Reminder } from "@shared/schema";

const newReminderSchema = z.object({
  message: z.string().min(1, "Message is required"),
  dueDate: z.string().min(1, "Due date is required"),
});

type NewReminderInput = z.infer<typeof newReminderSchema>;

export default function RemindersPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [filteredReminders, setFilteredReminders] = useState<Reminder[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const form = useForm<NewReminderInput>({
    resolver: zodResolver(newReminderSchema),
    defaultValues: {
      message: "",
      dueDate: new Date().toISOString().split("T")[0],
    },
  });

  useEffect(() => {
    if (user) {
      loadReminders();
    }
  }, [user]);

  useEffect(() => {
    filterReminders();
  }, [reminders, statusFilter]);

  const loadReminders = () => {
    if (!user) return;
    const userReminders = getRemindersByUser(user.id);
    // Sort by due date, closest first
    const sorted = userReminders.sort(
      (a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
    );
    setReminders(sorted);
    setIsLoading(false);
  };

  const filterReminders = () => {
    if (statusFilter === "all") {
      setFilteredReminders(reminders);
    } else {
      setFilteredReminders(reminders.filter((r) => r.status === statusFilter));
    }
  };

  const handleMarkDone = (reminder: Reminder) => {
    updateReminderStatus(reminder.id, "done");
    setReminders((prev) =>
      prev.map((r) => (r.id === reminder.id ? { ...r, status: "done" } : r))
    );
    toast({
      title: "Task completed",
      description: "Reminder marked as done.",
    });
  };

  const handleSnooze = (reminder: Reminder) => {
    // Snooze for 1 day
    const newDueDate = new Date(reminder.dueDate);
    newDueDate.setDate(newDueDate.getDate() + 1);
    
    const updatedReminder = {
      ...reminder,
      dueDate: newDueDate,
      status: "pending" as const,
    };
    saveReminder(updatedReminder);
    setReminders((prev) =>
      prev.map((r) => (r.id === reminder.id ? updatedReminder : r))
    );
    toast({
      title: "Reminder snoozed",
      description: "Reminder postponed by 1 day.",
    });
  };

  const handleDelete = (id: string) => {
    deleteReminder(id);
    setReminders((prev) => prev.filter((r) => r.id !== id));
    toast({
      title: "Reminder deleted",
      description: "The reminder has been removed.",
    });
  };

  const onSubmit = (data: NewReminderInput) => {
    if (!user) return;

    const newReminder = saveReminder({
      id: generateId(),
      userId: user.id,
      message: data.message,
      dueDate: new Date(data.dueDate),
      status: "pending",
      type: "manual",
      createdAt: new Date(),
    });

    setReminders((prev) =>
      [...prev, newReminder].sort(
        (a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
      )
    );
    form.reset();
    setIsDialogOpen(false);
    toast({
      title: "Reminder created",
      description: "Your reminder has been added.",
    });
  };

  if (isLoading) {
    return <RemindersSkeleton />;
  }

  const pendingCount = reminders.filter((r) => r.status === "pending").length;
  const doneCount = reminders.filter((r) => r.status === "done").length;

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">Reminders</h1>
          <p className="text-muted-foreground mt-1">
            Stay on top of your farming tasks
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-reminder">
              <Plus className="w-4 h-4 mr-2" />
              Add Reminder
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Reminder</DialogTitle>
              <DialogDescription>
                Add a new task or reminder for your farm
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="message"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Message</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="What do you need to remember?"
                          data-testid="input-reminder-message"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="dueDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Due Date</FormLabel>
                      <FormControl>
                        <Input
                          type="date"
                          data-testid="input-reminder-date"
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
                    onClick={() => setIsDialogOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" className="flex-1" data-testid="button-save-reminder">
                    Create
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-amber-500/10">
                <Clock className="w-5 h-5 text-amber-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{pendingCount}</p>
                <p className="text-sm text-muted-foreground">Pending</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-green-500/10">
                <Check className="w-5 h-5 text-green-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{doneCount}</p>
                <p className="text-sm text-muted-foreground">Completed</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filter */}
      <div className="flex gap-3">
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40" data-testid="select-reminder-filter">
            <Filter className="w-4 h-4 mr-2" />
            <SelectValue placeholder="Filter" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="done">Completed</SelectItem>
            <SelectItem value="snoozed">Snoozed</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Reminders List */}
      {filteredReminders.length > 0 ? (
        <div className="space-y-3">
          {filteredReminders.map((reminder) => (
            <ReminderCard
              key={reminder.id}
              reminder={reminder}
              onMarkDone={() => handleMarkDone(reminder)}
              onSnooze={() => handleSnooze(reminder)}
              onDelete={() => handleDelete(reminder.id)}
            />
          ))}
        </div>
      ) : (
        <EmptyState hasFilter={statusFilter !== "all"} />
      )}
    </div>
  );
}

function ReminderCard({
  reminder,
  onMarkDone,
  onSnooze,
  onDelete,
}: {
  reminder: Reminder;
  onMarkDone: () => void;
  onSnooze: () => void;
  onDelete: () => void;
}) {
  const isOverdue =
    reminder.status === "pending" && new Date(reminder.dueDate) < new Date();
  const isDone = reminder.status === "done";

  return (
    <Card
      className={`${isDone ? "opacity-60" : ""} ${isOverdue ? "border-destructive/50" : ""}`}
      data-testid={`reminder-card-${reminder.id}`}
    >
      <CardContent className="p-4">
        <div className="flex items-start gap-4">
          <div
            className={`p-2 rounded-lg ${
              reminder.type === "weather"
                ? "bg-blue-500/10"
                : reminder.type === "schedule"
                ? "bg-primary/10"
                : "bg-muted"
            }`}
          >
            {reminder.type === "weather" ? (
              <CloudRain className="w-5 h-5 text-blue-500" />
            ) : reminder.type === "schedule" ? (
              <Sprout className="w-5 h-5 text-primary" />
            ) : (
              <Bell className="w-5 h-5 text-muted-foreground" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <p className={`font-medium ${isDone ? "line-through" : ""}`}>
                {reminder.message}
              </p>
              <Badge
                variant={
                  isDone ? "secondary" : isOverdue ? "destructive" : "outline"
                }
                className="flex-shrink-0"
              >
                {isDone ? "Done" : isOverdue ? "Overdue" : "Pending"}
              </Badge>
            </div>
            <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground">
              <Calendar className="w-4 h-4" />
              <span>{formatDate(reminder.dueDate)}</span>
            </div>
          </div>
        </div>

        {!isDone && (
          <div className="flex items-center gap-2 mt-4 pt-4 border-t">
            <Button
              size="sm"
              onClick={onMarkDone}
              data-testid={`button-mark-done-${reminder.id}`}
            >
              <Check className="w-4 h-4 mr-1" />
              Done
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={onSnooze}
              data-testid={`button-snooze-${reminder.id}`}
            >
              <Clock className="w-4 h-4 mr-1" />
              Snooze
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={onDelete}
              className="ml-auto text-muted-foreground"
              data-testid={`button-delete-${reminder.id}`}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function EmptyState({ hasFilter }: { hasFilter: boolean }) {
  return (
    <div className="text-center py-16">
      <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-muted mb-6">
        <Bell className="w-10 h-10 text-muted-foreground" />
      </div>
      <h3 className="text-xl font-semibold mb-2">
        {hasFilter ? "No reminders found" : "No reminders yet"}
      </h3>
      <p className="text-muted-foreground max-w-md mx-auto">
        {hasFilter
          ? "Try adjusting your filter to see more reminders"
          : "Create reminders to stay on top of your farming tasks"}
      </p>
    </div>
  );
}

function RemindersSkeleton() {
  return (
    <div className="p-4 md:p-6 space-y-6 max-w-4xl mx-auto">
      <div className="flex justify-between items-center">
        <div className="space-y-2">
          <Skeleton className="h-8 w-32" />
          <Skeleton className="h-4 w-48" />
        </div>
        <Skeleton className="h-10 w-32" />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Skeleton className="h-20" />
        <Skeleton className="h-20" />
      </div>
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-32" />
        ))}
      </div>
    </div>
  );
}

function formatDate(date: Date | string): string {
  const d = new Date(date);
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  if (d.toDateString() === today.toDateString()) {
    return "Today";
  }
  if (d.toDateString() === tomorrow.toDateString()) {
    return "Tomorrow";
  }
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: d.getFullYear() !== today.getFullYear() ? "numeric" : undefined,
  });
}
