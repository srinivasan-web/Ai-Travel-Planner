import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarDays, MapPinned, Plus } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { savedTrips } from "@/features/travel/travel-data";
import { formatCurrency } from "@/lib/utils";

export function TripsList() {
  return (
    <div className="mx-auto grid max-w-7xl gap-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <Badge variant="secondary">Trip workspace</Badge>
          <h1 className="mt-3 text-3xl font-semibold tracking-normal">Saved trips</h1>
          <p className="mt-2 text-muted-foreground">
            Compare drafts, open itinerary timelines, and continue planning.
          </p>
        </div>
        <Button asChild>
          <Link href="/trips/new">
            <Plus aria-hidden="true" />
            Create Trip
          </Link>
        </Button>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {savedTrips.map((trip) => (
          <Card className="overflow-hidden" key={trip.id}>
            <div className="relative aspect-[16/10]">
              <Image
                alt={`${trip.destination} travel preview`}
                className="object-cover"
                fill
                sizes="(min-width: 1024px) 33vw, 100vw"
                src={trip.image}
              />
            </div>
            <CardHeader>
              <div className="flex items-center justify-between gap-3">
                <Badge
                  variant={trip.status === "Risk review" ? "warning" : trip.status === "AI ready" ? "success" : "secondary"}
                >
                  {trip.status}
                </Badge>
                <span className="text-sm text-muted-foreground">{trip.score}% fit</span>
              </div>
              <CardTitle>{trip.destination}</CardTitle>
              <CardDescription>{trip.region}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <CalendarDays className="h-4 w-4" aria-hidden="true" />
                  {trip.dates} . {trip.days} days
                </div>
                <div className="flex items-center gap-2">
                  <MapPinned className="h-4 w-4" aria-hidden="true" />
                  {trip.interests.join(", ")}
                </div>
                <Progress value={trip.score} />
                <div className="flex items-center justify-between gap-3 pt-2">
                  <span className="font-medium text-foreground">{formatCurrency(trip.budget)}</span>
                  <Button asChild size="sm" variant="outline">
                    <Link href={`/trips/${trip.id}`}>
                      Open
                      <ArrowRight aria-hidden="true" />
                    </Link>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
