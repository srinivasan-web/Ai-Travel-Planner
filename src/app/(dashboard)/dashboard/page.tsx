import Link from "next/link";
import {
  ArrowRight,
  Bot,
  CalendarDays,
  CircleDollarSign,
  Luggage,
  ShieldCheck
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
import { Separator } from "@/components/ui/separator";
import { formatCurrency } from "@/lib/utils";

const metrics = [
  {
    label: "Active trips",
    value: "3",
    change: "+2 this month",
    icon: CalendarDays
  },
  {
    label: "Budget tracked",
    value: formatCurrency(4280),
    change: "82% allocated",
    icon: CircleDollarSign
  },
  {
    label: "Risk posture",
    value: "Low",
    change: "No alerts today",
    icon: ShieldCheck
  },
  {
    label: "Packing progress",
    value: "68%",
    change: "17 items left",
    icon: Luggage
  }
];

const upcomingTrips = [
  {
    destination: "Kyoto, Japan",
    dates: "Apr 12 - Apr 19",
    budget: "$2,400",
    status: "AI ready"
  },
  {
    destination: "Lisbon, Portugal",
    dates: "May 4 - May 11",
    budget: "$1,820",
    status: "Draft"
  },
  {
    destination: "Banff, Canada",
    dates: "Jun 8 - Jun 14",
    budget: "$2,950",
    status: "Risk review"
  }
];

const agentSignals = [
  "Budget agent found 12% hotel savings in Kyoto.",
  "Risk agent recommends flexible outdoor plans for day 3.",
  "Packing agent added rain gear based on travel month.",
  "Hotel agent ranked walkability over star rating for Lisbon."
];

export default function DashboardPage() {
  return (
    <div className="mx-auto grid max-w-7xl gap-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <Badge variant="secondary">Workspace overview</Badge>
          <h1 className="mt-3 text-3xl font-semibold tracking-normal">
            Travel command center
          </h1>
          <p className="mt-2 text-muted-foreground">
            Monitor itineraries, budgets, risks, packing, and AI recommendations.
          </p>
        </div>
        <Button asChild>
          <Link href="/trips/new">
            Create trip
            <ArrowRight aria-hidden="true" />
          </Link>
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <Card key={metric.label}>
            <CardContent className="p-5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm text-muted-foreground">{metric.label}</p>
                  <p className="mt-2 text-2xl font-semibold">{metric.value}</p>
                </div>
                <span className="flex h-10 w-10 items-center justify-center rounded-md bg-primary/10 text-primary">
                  <metric.icon className="h-5 w-5" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-4 text-sm text-muted-foreground">{metric.change}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.4fr_0.9fr]">
        <Card>
          <CardHeader className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <CardTitle>Upcoming trips</CardTitle>
              <CardDescription>
                Saved plans with budget and AI readiness signals.
              </CardDescription>
            </div>
            <Button asChild variant="outline">
              <Link href="/trips">View all</Link>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-1">
              {upcomingTrips.map((trip) => (
                <div
                  className="grid gap-3 rounded-md p-3 hover:bg-secondary md:grid-cols-[1.3fr_1fr_auto_auto] md:items-center"
                  key={trip.destination}
                >
                  <div>
                    <p className="font-medium">{trip.destination}</p>
                    <p className="text-sm text-muted-foreground">{trip.dates}</p>
                  </div>
                  <p className="text-sm text-muted-foreground">{trip.budget}</p>
                  <Badge
                    variant={
                      trip.status === "AI ready"
                        ? "success"
                        : trip.status === "Risk review"
                          ? "warning"
                          : "secondary"
                    }
                  >
                    {trip.status}
                  </Badge>
                  <Button asChild size="sm" variant="ghost">
                    <Link href="/trips/demo">Open</Link>
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-md bg-accent text-accent-foreground">
                <Bot className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <CardTitle>Agent signals</CardTitle>
                <CardDescription>Context-aware recommendations.</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {agentSignals.map((signal, index) => (
                <div key={signal}>
                  <div className="flex gap-3">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-primary/10 text-xs font-semibold text-primary">
                      {index + 1}
                    </span>
                    <p className="text-sm leading-6">{signal}</p>
                  </div>
                  {index < agentSignals.length - 1 ? <Separator className="mt-4" /> : null}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
