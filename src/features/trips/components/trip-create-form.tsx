"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Bot, CalendarDays, Check, Loader2, MapPin, Sparkles } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  destinationSuggestions,
  interestOptions
} from "@/features/travel/travel-data";
import { cn } from "@/lib/utils";
import { useNotificationStore, useTripStore } from "@/store";

const createTripSchema = z.object({
  destination: z.string().trim().min(2, "Destination is required"),
  durationDays: z
    .number({ invalid_type_error: "Days must be a number" })
    .int("Use a whole number of days")
    .min(1, "Choose at least 1 day")
    .max(30, "Trips can be up to 30 days"),
  budgetTier: z.enum(["budget", "standard", "premium", "luxury"]),
  travelMonth: z.string().min(1, "Travel month is required"),
  travelStyle: z.enum(["relaxed", "balanced", "packed"]),
  interests: z.array(z.string()).min(2, "Choose at least two interests"),
  notes: z.string().max(400, "Notes cannot exceed 400 characters").optional()
});

type CreateTripFormValues = z.infer<typeof createTripSchema>;

const budgetOptions = [
  { value: "budget", label: "Budget" },
  { value: "standard", label: "Mid range" },
  { value: "premium", label: "Premium" },
  { value: "luxury", label: "Luxury" }
] as const;

const styleOptions = [
  { value: "relaxed", label: "Relaxed" },
  { value: "balanced", label: "Balanced" },
  { value: "packed", label: "Packed" }
] as const;

export function TripCreateForm({
  initialDestination = ""
}: {
  initialDestination?: string;
}) {
  const router = useRouter();
  const setDraft = useTripStore((state) => state.setDraft);
  const isGenerating = useTripStore((state) => state.isGenerating);
  const setGenerating = useTripStore((state) => state.setGenerating);
  const addNotification = useNotificationStore((state) => state.addNotification);
  const {
    formState: { errors },
    handleSubmit,
    register,
    setValue,
    watch
  } = useForm<CreateTripFormValues>({
    resolver: zodResolver(createTripSchema),
    defaultValues: {
      destination: initialDestination,
      durationDays: 7,
      budgetTier: "standard",
      travelMonth: "2026-04",
      travelStyle: "balanced",
      interests: ["Food", "Architecture", "Hidden gems"],
      notes: ""
    }
  });

  const selectedInterests = watch("interests");

  const toggleInterest = (interest: string) => {
    const nextInterests = selectedInterests.includes(interest)
      ? selectedInterests.filter((item) => item !== interest)
      : [...selectedInterests, interest];

    setValue("interests", nextInterests, {
      shouldDirty: true,
      shouldValidate: true
    });
  };

  const onSubmit = async (values: CreateTripFormValues) => {
    setDraft({
      destination: values.destination,
      durationDays: values.durationDays,
      budgetTier: values.budgetTier,
      travelMonth: values.travelMonth,
      travelStyle: values.travelStyle,
      interests: values.interests
    });
    setGenerating(true);

    await new Promise((resolve) => {
      window.setTimeout(resolve, 950);
    });

    setGenerating(false);
    addNotification({
      type: "success",
      title: "AI trip generated",
      description: `${values.destination} is ready for review.`
    });
    router.push("/trips/demo");
  };

  return (
    <div className="mx-auto grid max-w-7xl gap-6 xl:grid-cols-[1fr_0.72fr]">
      <Card>
        <CardHeader>
          <Badge className="w-fit" variant="secondary">
            Create New Trip
          </Badge>
          <CardTitle className="text-2xl">Tell the planner what matters</CardTitle>
          <CardDescription>
            Destination, pace, budget, season, and interests become shared context
            for itinerary, hotel, packing, and risk agents.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="grid gap-5" onSubmit={handleSubmit(onSubmit)}>
            <div className="grid gap-5 lg:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="destination">Destination</Label>
                <div className="relative">
                  <MapPin
                    aria-hidden="true"
                    className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                  />
                  <Input
                    autoComplete="off"
                    className="pl-9"
                    id="destination"
                    list="destination-suggestions"
                    placeholder="Kyoto, Japan"
                    {...register("destination")}
                  />
                  <datalist id="destination-suggestions">
                    {destinationSuggestions.map((destination) => (
                      <option key={destination} value={destination} />
                    ))}
                  </datalist>
                </div>
                {errors.destination ? (
                  <p className="text-sm text-destructive">{errors.destination.message}</p>
                ) : null}
              </div>

              <div className="space-y-2">
                <Label htmlFor="durationDays">Days</Label>
                <div className="relative">
                  <CalendarDays
                    aria-hidden="true"
                    className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                  />
                  <Input
                    className="pl-9"
                    id="durationDays"
                    min={1}
                    max={30}
                    type="number"
                    {...register("durationDays", { valueAsNumber: true })}
                  />
                </div>
                {errors.durationDays ? (
                  <p className="text-sm text-destructive">{errors.durationDays.message}</p>
                ) : null}
              </div>

              <div className="space-y-2">
                <Label htmlFor="budgetTier">Budget Tier</Label>
                <Select id="budgetTier" {...register("budgetTier")}>
                  {budgetOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="travelMonth">Travel Month</Label>
                <Input id="travelMonth" type="month" {...register("travelMonth")} />
                {errors.travelMonth ? (
                  <p className="text-sm text-destructive">{errors.travelMonth.message}</p>
                ) : null}
              </div>
            </div>

            <div className="space-y-3">
              <Label>Travel Style</Label>
              <div className="grid gap-2 sm:grid-cols-3">
                {styleOptions.map((style) => {
                  const active = watch("travelStyle") === style.value;

                  return (
                    <button
                      aria-pressed={active}
                      className={cn(
                        "focus-ring rounded-md border px-4 py-3 text-left text-sm font-medium transition-colors hover:bg-secondary",
                        active && "border-primary bg-primary/10 text-primary"
                      )}
                      key={style.value}
                      onClick={() =>
                        setValue("travelStyle", style.value, {
                          shouldDirty: true,
                          shouldValidate: true
                        })
                      }
                      type="button"
                    >
                      {style.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-3">
              <Label>Interests</Label>
              <div className="flex flex-wrap gap-2">
                {interestOptions.map((interest) => {
                  const active = selectedInterests.includes(interest);

                  return (
                    <button
                      aria-pressed={active}
                      className={cn(
                        "focus-ring inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm transition-colors hover:bg-secondary",
                        active && "border-primary bg-primary/10 text-primary"
                      )}
                      key={interest}
                      onClick={() => toggleInterest(interest)}
                      type="button"
                    >
                      {active ? <Check aria-hidden="true" className="h-3.5 w-3.5" /> : null}
                      {interest}
                    </button>
                  );
                })}
              </div>
              {errors.interests ? (
                <p className="text-sm text-destructive">{errors.interests.message}</p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                placeholder="Dietary preferences, accessibility needs, must-see places, or hotel constraints."
                rows={4}
                {...register("notes")}
              />
              {errors.notes ? (
                <p className="text-sm text-destructive">{errors.notes.message}</p>
              ) : null}
            </div>

            <Button className="w-full sm:w-fit" isLoading={isGenerating} size="lg" type="submit">
              <Bot aria-hidden="true" />
              AI Generate Trip
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>Generation Preview</CardTitle>
            <CardDescription>
              The agent composes itinerary, hotels, budget, packing, risk, and chat
              memory from the same trip brief.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isGenerating ? (
              <div className="space-y-4">
                <Skeleton className="h-16" />
                <Skeleton className="h-24" />
                <Skeleton className="h-24" />
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Drafting route, budget, and risk model
                </div>
              </div>
            ) : (
              <div className="grid gap-3">
                {[
                  "Timeline with morning, afternoon, and evening activities",
                  "Hotel ranking with reasoning and price tier",
                  "Budget dashboard with buffer tracking",
                  "Packing checklist and risk recommendations"
                ].map((item) => (
                  <div className="flex gap-3 rounded-md border bg-secondary/40 p-3" key={item}>
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    <p className="text-sm leading-6">{item}</p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
