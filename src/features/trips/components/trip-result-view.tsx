import Link from "next/link";
import { ArrowLeft, Hotel, Luggage, ShieldAlert, WalletCards } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { demoItinerary, savedTrips } from "@/features/travel/travel-data";
import { formatCurrency } from "@/lib/utils";
import { ItineraryEditor } from "./itinerary-editor";

const planningSignals = [
  {
    label: "Budget fit",
    value: "92%",
    href: "/budget",
    icon: WalletCards
  },
  {
    label: "Hotel matches",
    value: "3",
    href: "/hotels",
    icon: Hotel
  },
  {
    label: "Packing done",
    value: "56%",
    href: "/packing",
    icon: Luggage
  },
  {
    label: "Risk score",
    value: "Low",
    href: "/risk",
    icon: ShieldAlert
  }
];

export function TripResultView({ tripId }: { tripId: string }) {
  const trip = savedTrips.find((item) => item.id === tripId) ?? savedTrips[0];

  return (
    <div className="mx-auto grid max-w-7xl gap-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <Button asChild className="mb-4" size="sm" variant="ghost">
            <Link href="/trips">
              <ArrowLeft aria-hidden="true" />
              Trips
            </Link>
          </Button>
          <div className="flex flex-wrap gap-2">
            <Badge>{trip.status}</Badge>
            <Badge variant="secondary">{trip.dates}</Badge>
            <Badge variant="outline">{trip.days} days</Badge>
          </div>
          <h1 className="mt-4 text-3xl font-semibold tracking-normal">
            {trip.destination}
          </h1>
          <p className="mt-2 max-w-3xl text-muted-foreground">
            Editable AI itinerary with cost, duration, travel notes, drag and drop
            reordering, and auto-save behavior.
          </p>
        </div>
        <Button asChild variant="outline">
          <Link href="/chat">Ask trip assistant</Link>
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {planningSignals.map((signal) => (
          <Card key={signal.label}>
            <CardContent className="flex items-center justify-between gap-4 p-5">
              <div>
                <p className="text-sm text-muted-foreground">{signal.label}</p>
                <p className="mt-2 text-2xl font-semibold">{signal.value}</p>
              </div>
              <Button asChild size="icon" variant="secondary">
                <Link aria-label={`Open ${signal.label}`} href={signal.href}>
                  <signal.icon aria-hidden="true" className="h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader className="gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <CardTitle>Trip Snapshot</CardTitle>
            <CardDescription>
              {trip.region} itinerary planned around {trip.interests.join(", ")}.
            </CardDescription>
          </div>
          <div className="text-sm text-muted-foreground">
            Budget target: <span className="font-medium text-foreground">{formatCurrency(trip.budget)}</span>
          </div>
        </CardHeader>
      </Card>

      <ItineraryEditor initialDays={demoItinerary} />
    </div>
  );
}
