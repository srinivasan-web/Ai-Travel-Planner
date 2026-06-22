"use client";

import Image from "next/image";
import { MapPin, Star, WalletCards } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { hotelRecommendations } from "@/features/travel/travel-data";
import { formatCurrency } from "@/lib/utils";
import type { BudgetTierLabel } from "@/types/travel";

const categories = ["All", "Budget", "Mid Range", "Luxury"] as const;
type HotelFilter = (typeof categories)[number];

export function HotelRecommendations() {
  return (
    <div className="mx-auto grid max-w-7xl gap-6">
      <div>
        <Badge variant="secondary">Hotel Recommendation Page</Badge>
        <h1 className="mt-3 text-3xl font-semibold tracking-normal">
          Hotels matched to your itinerary
        </h1>
        <p className="mt-2 max-w-3xl text-muted-foreground">
          Compare budget, mid range, and luxury options with AI reasoning tied to
          walkability, transit, price, and trip style.
        </p>
      </div>

      <Tabs defaultValue="All">
        <TabsList aria-label="Hotel category filters" className="flex flex-wrap">
          {categories.map((category) => (
            <TabsTrigger key={category} value={category}>
              {category}
            </TabsTrigger>
          ))}
        </TabsList>
        {categories.map((category) => (
          <TabsContent key={category} value={category}>
            <HotelGrid category={category} />
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}

function HotelGrid({ category }: { category: HotelFilter }) {
  const hotels = hotelRecommendations.filter((hotel) =>
    category === "All" ? true : hotel.category === (category as BudgetTierLabel)
  );

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      {hotels.map((hotel) => (
        <Card className="overflow-hidden" key={hotel.id}>
          <div className="relative aspect-[16/11]">
            <Image
              alt={`${hotel.name} hotel`}
              className="object-cover"
              fill
              sizes="(min-width: 1024px) 33vw, 100vw"
              src={hotel.image}
            />
            <Badge className="absolute left-3 top-3 bg-background text-foreground">
              {hotel.category}
            </Badge>
          </div>
          <CardHeader>
            <div className="flex items-start justify-between gap-4">
              <div>
                <CardTitle>{hotel.name}</CardTitle>
                <CardDescription className="mt-2 flex items-center gap-2">
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                  {hotel.area}
                </CardDescription>
              </div>
              <Badge variant="secondary">
                <Star className="mr-1 h-3.5 w-3.5 fill-current" aria-hidden="true" />
                {hotel.rating}
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="mb-4 flex items-center gap-2 text-sm">
              <WalletCards className="h-4 w-4 text-primary" aria-hidden="true" />
              <span className="text-2xl font-semibold">
                {formatCurrency(hotel.nightlyRate)}
              </span>
              <span className="text-muted-foreground">per night</span>
            </div>
            <p className="text-sm leading-6 text-muted-foreground">{hotel.reason}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {hotel.tags.map((tag) => (
                <Badge key={tag} variant="outline">
                  {tag}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
