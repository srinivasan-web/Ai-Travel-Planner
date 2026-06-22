"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { Bell, CalendarDays, Mail, MapPinned, Save, Settings, UserRound } from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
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
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { savedTrips } from "@/features/travel/travel-data";
import { formatCurrency, getInitials } from "@/lib/utils";
import { useAuthStore, useNotificationStore } from "@/store";

export function ProfilePage() {
  const user = useAuthStore((state) => state.user);
  const addNotification = useNotificationStore((state) => state.addNotification);
  const [preferences, setPreferences] = React.useState({
    priceAlerts: true,
    riskAlerts: true,
    packingReminders: false
  });

  const displayUser = user ?? {
    name: "Aarav Sharma",
    email: "aarav@trao.ai"
  };

  return (
    <div className="mx-auto grid max-w-7xl gap-6">
      <div>
        <Badge variant="secondary">Profile Page</Badge>
        <h1 className="mt-3 text-3xl font-semibold tracking-normal">
          Personal travel workspace
        </h1>
        <p className="mt-2 text-muted-foreground">
          Manage personal information, trip history, saved trips, and preferences.
        </p>
      </div>

      <Card>
        <CardContent className="flex flex-col gap-5 p-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16">
              <AvatarFallback className="text-lg">
                {getInitials(displayUser.name)}
              </AvatarFallback>
            </Avatar>
            <div>
              <h2 className="text-2xl font-semibold">{displayUser.name}</h2>
              <p className="mt-1 text-muted-foreground">{displayUser.email}</p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-md border bg-background p-3">
              <p className="text-2xl font-semibold">12</p>
              <p className="text-xs text-muted-foreground">Trips</p>
            </div>
            <div className="rounded-md border bg-background p-3">
              <p className="text-2xl font-semibold">8</p>
              <p className="text-xs text-muted-foreground">Saved</p>
            </div>
            <div className="rounded-md border bg-background p-3">
              <p className="text-2xl font-semibold">4.8</p>
              <p className="text-xs text-muted-foreground">Fit avg</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="personal">
        <TabsList aria-label="Profile sections" className="flex flex-wrap">
          <TabsTrigger value="personal">Personal</TabsTrigger>
          <TabsTrigger value="history">Trip History</TabsTrigger>
          <TabsTrigger value="saved">Saved Trips</TabsTrigger>
          <TabsTrigger value="preferences">Preferences</TabsTrigger>
        </TabsList>

        <TabsContent value="personal">
          <Card>
            <CardHeader>
              <CardTitle>Personal Information</CardTitle>
              <CardDescription>Details used for bookings, exports, and trip memory.</CardDescription>
            </CardHeader>
            <CardContent>
              <form
                className="grid gap-4 md:grid-cols-2"
                onSubmit={(event) => {
                  event.preventDefault();
                  addNotification({
                    type: "success",
                    title: "Profile saved",
                    description: "Your personal information is updated."
                  });
                }}
              >
                <div className="space-y-2">
                  <Label htmlFor="profile-name">Name</Label>
                  <Input defaultValue={displayUser.name} id="profile-name" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="profile-email">Email</Label>
                  <Input defaultValue={displayUser.email} id="profile-email" inputMode="email" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="home-airport">Home airport</Label>
                  <Input defaultValue="BLR" id="home-airport" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="currency">Currency</Label>
                  <Input defaultValue="USD" id="currency" />
                </div>
                <Button className="md:col-span-2 md:w-fit" type="submit">
                  <Save aria-hidden="true" />
                  Save Profile
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history">
          <div className="grid gap-4">
            {savedTrips.map((trip) => (
              <Card key={trip.id}>
                <CardContent className="grid gap-4 p-4 md:grid-cols-[auto_1fr_auto] md:items-center">
                  <span className="flex h-11 w-11 items-center justify-center rounded-md bg-primary/10 text-primary">
                    <CalendarDays className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-medium">{trip.destination}</p>
                    <p className="text-sm text-muted-foreground">
                      {trip.dates} . {formatCurrency(trip.budget)}
                    </p>
                  </div>
                  <Button asChild size="sm" variant="outline">
                    <Link href={`/trips/${trip.id}`}>Open</Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="saved">
          <div className="grid gap-4 lg:grid-cols-3">
            {savedTrips.map((trip) => (
              <Card className="overflow-hidden" key={trip.id}>
                <div className="relative aspect-[16/10]">
                  <Image
                    alt={`${trip.destination} saved trip`}
                    className="object-cover"
                    fill
                    sizes="(min-width: 1024px) 33vw, 100vw"
                    src={trip.image}
                  />
                </div>
                <CardHeader>
                  <CardTitle>{trip.destination}</CardTitle>
                  <CardDescription>{trip.interests.join(", ")}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button asChild className="w-full" variant="outline">
                    <Link href={`/trips/${trip.id}`}>
                      <MapPinned aria-hidden="true" />
                      Continue Trip
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="preferences">
          <Card>
            <CardHeader>
              <CardTitle>Preferences</CardTitle>
              <CardDescription>Personalized alerts and planning defaults.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3">
              {[
                {
                  id: "priceAlerts",
                  label: "Price alerts",
                  description: "Notify when hotel or flight estimates move."
                },
                {
                  id: "riskAlerts",
                  label: "Risk alerts",
                  description: "Send warnings when weather, crowd, or budget risk changes."
                },
                {
                  id: "packingReminders",
                  label: "Packing reminders",
                  description: "Remind me about incomplete essential checklist items."
                }
              ].map((preference) => (
                <div
                  className="flex items-center justify-between gap-4 rounded-md border bg-background p-4"
                  key={preference.id}
                >
                  <div className="flex items-start gap-3">
                    {preference.id === "priceAlerts" ? (
                      <Mail className="mt-0.5 h-4 w-4 text-primary" aria-hidden="true" />
                    ) : preference.id === "riskAlerts" ? (
                      <Bell className="mt-0.5 h-4 w-4 text-primary" aria-hidden="true" />
                    ) : (
                      <Settings className="mt-0.5 h-4 w-4 text-primary" aria-hidden="true" />
                    )}
                    <div>
                      <p className="font-medium">{preference.label}</p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {preference.description}
                      </p>
                    </div>
                  </div>
                  <Switch
                    checked={preferences[preference.id as keyof typeof preferences]}
                    onClick={() =>
                      setPreferences((current) => ({
                        ...current,
                        [preference.id]: !current[preference.id as keyof typeof current]
                      }))
                    }
                  />
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
