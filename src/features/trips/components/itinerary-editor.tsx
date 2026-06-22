"use client";

import * as React from "react";
import {
  CalendarClock,
  CircleDollarSign,
  GripVertical,
  Pencil,
  Plus,
  RotateCw,
  Save,
  Trash2
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { formatCurrency } from "@/lib/utils";
import { useNotificationStore } from "@/store";
import type { ItineraryDay, TimeOfDayLabel, TripActivity } from "@/types/travel";

type ActivityFormState = Omit<TripActivity, "id">;

const emptyActivityForm: ActivityFormState = {
  timeOfDay: "Morning",
  title: "",
  description: "",
  location: "",
  cost: 25,
  duration: "1.5h",
  notes: "",
  category: "Culture"
};

const createId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

export function ItineraryEditor({ initialDays }: { initialDays: ItineraryDay[] }) {
  const addNotification = useNotificationStore((state) => state.addNotification);
  const [days, setDays] = React.useState(initialDays);
  const [activeDayId, setActiveDayId] = React.useState(initialDays[0]?.id ?? "");
  const [draggedActivityId, setDraggedActivityId] = React.useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editingActivityId, setEditingActivityId] = React.useState<string | null>(null);
  const [formState, setFormState] = React.useState<ActivityFormState>(emptyActivityForm);
  const [saving, setSaving] = React.useState(false);
  const [regenerating, setRegenerating] = React.useState(false);
  const hasMounted = React.useRef(false);

  const activeDay = days.find((day) => day.id === activeDayId) ?? days[0];

  React.useEffect(() => {
    if (!hasMounted.current) {
      hasMounted.current = true;
      return;
    }

    setSaving(true);
    const timeoutId = window.setTimeout(() => {
      setSaving(false);
    }, 700);

    return () => window.clearTimeout(timeoutId);
  }, [days]);

  const updateActiveDay = (updater: (day: ItineraryDay) => ItineraryDay) => {
    setDays((currentDays) =>
      currentDays.map((day) => (day.id === activeDay.id ? updater(day) : day))
    );
  };

  const openCreateDialog = () => {
    setEditingActivityId(null);
    setFormState(emptyActivityForm);
    setDialogOpen(true);
  };

  const openEditDialog = (activity: TripActivity) => {
    setEditingActivityId(activity.id);
    setFormState({
      timeOfDay: activity.timeOfDay,
      title: activity.title,
      description: activity.description,
      location: activity.location,
      cost: activity.cost,
      duration: activity.duration,
      notes: activity.notes,
      category: activity.category
    });
    setDialogOpen(true);
  };

  const saveActivity = () => {
    if (!formState.title.trim()) {
      return;
    }

    updateActiveDay((day) => {
      if (editingActivityId) {
        return {
          ...day,
          activities: day.activities.map((activity) =>
            activity.id === editingActivityId ? { ...activity, ...formState } : activity
          )
        };
      }

      return {
        ...day,
        activities: [
          ...day.activities,
          {
            ...formState,
            id: createId()
          }
        ]
      };
    });
    setDialogOpen(false);
    addNotification({
      type: "success",
      title: editingActivityId ? "Activity updated" : "Activity added",
      description: "Your itinerary has been auto-saved."
    });
  };

  const deleteActivity = (activityId: string) => {
    updateActiveDay((day) => ({
      ...day,
      activities: day.activities.filter((activity) => activity.id !== activityId)
    }));
  };

  const reorderActivity = (targetActivityId: string) => {
    if (!draggedActivityId || draggedActivityId === targetActivityId) {
      return;
    }

    updateActiveDay((day) => {
      const fromIndex = day.activities.findIndex(
        (activity) => activity.id === draggedActivityId
      );
      const toIndex = day.activities.findIndex(
        (activity) => activity.id === targetActivityId
      );

      if (fromIndex < 0 || toIndex < 0) {
        return day;
      }

      const nextActivities = [...day.activities];
      const [movedActivity] = nextActivities.splice(fromIndex, 1);
      nextActivities.splice(toIndex, 0, movedActivity);

      return {
        ...day,
        activities: nextActivities
      };
    });
    setDraggedActivityId(null);
  };

  const regenerateDay = async () => {
    setRegenerating(true);

    await new Promise((resolve) => {
      window.setTimeout(resolve, 850);
    });

    updateActiveDay((day) => ({
      ...day,
      summary:
        "Regenerated with better transit spacing, softer meal timing, and a stronger weather fallback.",
      activities: day.activities.map((activity, index) => ({
        ...activity,
        notes:
          index === 0
            ? "AI moved this earlier to reduce crowd pressure."
            : activity.notes
      }))
    }));
    setRegenerating(false);
    addNotification({
      type: "info",
      title: "Day regenerated",
      description: `${activeDay.title} has a refreshed sequence.`
    });
  };

  const dayCost = activeDay.activities.reduce(
    (total, activity) => total + activity.cost,
    0
  );

  return (
    <div className="grid gap-6 xl:grid-cols-[0.35fr_1fr]">
      <Card className="h-fit">
        <CardHeader>
          <CardTitle>Timeline</CardTitle>
          <CardDescription>Switch days and review AI pacing.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-2">
          {days.map((day) => (
            <button
              className={`focus-ring rounded-md border p-3 text-left transition-colors hover:bg-secondary ${
                activeDay.id === day.id ? "border-primary bg-primary/10" : "bg-background"
              }`}
              key={day.id}
              onClick={() => setActiveDayId(day.id)}
              type="button"
            >
              <p className="text-sm font-semibold">Day {day.day}</p>
              <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{day.title}</p>
            </button>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge>Day {activeDay.day}</Badge>
              <Badge variant="outline">{formatCurrency(dayCost)} estimated</Badge>
              <Badge variant="secondary">{activeDay.activities.length} activities</Badge>
            </div>
            <CardTitle className="mt-4 text-2xl">{activeDay.title}</CardTitle>
            <CardDescription className="mt-2 max-w-2xl">
              {activeDay.summary}
            </CardDescription>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button onClick={openCreateDialog} type="button" variant="outline">
              <Plus aria-hidden="true" />
              Add Activity
            </Button>
            <Button
              isLoading={regenerating}
              onClick={regenerateDay}
              type="button"
              variant="secondary"
            >
              <RotateCw aria-hidden="true" />
              Regenerate Day
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="mb-4 flex items-center gap-2 text-sm text-muted-foreground">
            <Save aria-hidden="true" className="h-4 w-4" />
            {saving ? "Auto saving changes..." : "All changes saved"}
          </div>
          <div className="space-y-3">
            {activeDay.activities.map((activity) => (
              <article
                className="rounded-lg border bg-background p-4 transition-colors hover:bg-secondary/50"
                draggable
                key={activity.id}
                onDragOver={(event) => event.preventDefault()}
                onDragStart={() => setDraggedActivityId(activity.id)}
                onDrop={() => reorderActivity(activity.id)}
              >
                <div className="grid gap-4 md:grid-cols-[auto_1fr_auto]">
                  <button
                    aria-label={`Reorder ${activity.title}`}
                    className="focus-ring hidden cursor-grab rounded-md p-2 text-muted-foreground md:block"
                    type="button"
                  >
                    <GripVertical className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="secondary">{activity.timeOfDay}</Badge>
                      <Badge variant="outline">{activity.category}</Badge>
                    </div>
                    <h3 className="mt-3 text-lg font-semibold">{activity.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">
                      {activity.description}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-3 text-sm text-muted-foreground">
                      <span>{activity.location}</span>
                      <span className="inline-flex items-center gap-1">
                        <CircleDollarSign className="h-4 w-4" aria-hidden="true" />
                        {formatCurrency(activity.cost)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <CalendarClock className="h-4 w-4" aria-hidden="true" />
                        {activity.duration}
                      </span>
                    </div>
                    <p className="mt-3 rounded-md bg-secondary/60 p-3 text-sm">
                      {activity.notes}
                    </p>
                  </div>
                  <div className="flex gap-2 md:flex-col">
                    <Button
                      aria-label={`Edit ${activity.title}`}
                      onClick={() => openEditDialog(activity)}
                      size="icon"
                      type="button"
                      variant="ghost"
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      aria-label={`Delete ${activity.title}`}
                      onClick={() => deleteActivity(activity.id)}
                      size="icon"
                      type="button"
                      variant="ghost"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent onClose={() => setDialogOpen(false)} title="Activity editor">
          <DialogHeader>
            <DialogTitle>{editingActivityId ? "Edit Activity" : "Add Activity"}</DialogTitle>
            <DialogDescription>
              Update activity timing, cost, duration, and travel notes.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">
            <div className="space-y-2">
              <Label htmlFor="activity-title">Title</Label>
              <Input
                id="activity-title"
                onChange={(event) =>
                  setFormState((current) => ({ ...current, title: event.target.value }))
                }
                value={formState.title}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="activity-time">Time</Label>
                <Select
                  id="activity-time"
                  onChange={(event) =>
                    setFormState((current) => ({
                      ...current,
                      timeOfDay: event.target.value as TimeOfDayLabel
                    }))
                  }
                  value={formState.timeOfDay}
                >
                  <option value="Morning">Morning</option>
                  <option value="Afternoon">Afternoon</option>
                  <option value="Evening">Evening</option>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="activity-category">Category</Label>
                <Input
                  id="activity-category"
                  onChange={(event) =>
                    setFormState((current) => ({
                      ...current,
                      category: event.target.value
                    }))
                  }
                  value={formState.category}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="activity-description">Description</Label>
              <Textarea
                id="activity-description"
                onChange={(event) =>
                  setFormState((current) => ({
                    ...current,
                    description: event.target.value
                  }))
                }
                rows={3}
                value={formState.description}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="activity-location">Location</Label>
                <Input
                  id="activity-location"
                  onChange={(event) =>
                    setFormState((current) => ({
                      ...current,
                      location: event.target.value
                    }))
                  }
                  value={formState.location}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="activity-cost">Cost</Label>
                <Input
                  id="activity-cost"
                  min={0}
                  onChange={(event) =>
                    setFormState((current) => ({
                      ...current,
                      cost: Number(event.target.value)
                    }))
                  }
                  type="number"
                  value={formState.cost}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="activity-duration">Duration</Label>
                <Input
                  id="activity-duration"
                  onChange={(event) =>
                    setFormState((current) => ({
                      ...current,
                      duration: event.target.value
                    }))
                  }
                  value={formState.duration}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="activity-notes">Travel Notes</Label>
              <Textarea
                id="activity-notes"
                onChange={(event) =>
                  setFormState((current) => ({
                    ...current,
                    notes: event.target.value
                  }))
                }
                rows={3}
                value={formState.notes}
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button onClick={() => setDialogOpen(false)} type="button" variant="outline">
                Cancel
              </Button>
              <Button onClick={saveActivity} type="button">
                Save Activity
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
