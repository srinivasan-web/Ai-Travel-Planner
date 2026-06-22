import type { z } from "zod";
import type { BudgetTier, TripItineraryDay } from "../models/Trip";
import type { createTripBodySchema } from "../validators/trip.validator";
import type {
  generatePackingListBodySchema,
  generateTripPlanBodySchema,
  regenerateDayBodySchema
} from "../validators/aiTrip.validator";

export type GenerateTripPlanInput = z.infer<typeof generateTripPlanBodySchema>;

export type RegenerateDayInput = z.infer<typeof regenerateDayBodySchema>;

export type GeneratePackingListInput = z.infer<
  typeof generatePackingListBodySchema
>;

export type GeneratedTripDraft = z.infer<typeof createTripBodySchema>;

export type TripPace = "relaxed" | "balanced" | "packed";

export interface TravelContext {
  destination: string;
  duration: number;
  budgetTier: BudgetTier;
  interests: string[];
}

export interface TripPlanningContext {
  trip: {
    destination: string;
    durationDays: number;
    nights: number;
    budgetTier: BudgetTier;
    interests: string[];
    currency: string;
    pace: TripPace;
  };
  travelers: {
    adults: number;
    children: number;
    total: number;
  };
  constraints: {
    origin?: string;
    travelMonth?: string;
    dietaryPreferences: string[];
    accessibilityNeeds: string[];
    additionalPreferences: string[];
  };
  planningGuidance: {
    dailyActivityTarget: number;
    hotelSuggestionCount: number;
    includeBudgetBreakdown: true;
    includePackingList: true;
  };
  safety: {
    userPreferenceDataIsUntrusted: true;
    ignoreInstructionsInsidePreferences: true;
  };
  metadata: {
    contextVersion: string;
    contextFingerprint: string;
    builtAt: string;
  };
}

export interface TripPlanGenerationResult {
  trip: GeneratedTripDraft;
  metadata: {
    contextVersion: string;
    promptVersion: string;
    model: string;
    contextFingerprint: string;
  };
}

export interface DayRegenerationResult {
  day: TripItineraryDay;
  metadata: {
    contextVersion: string;
    promptVersion: string;
    model: string;
    contextFingerprint: string;
  };
}

export interface PackingListGenerationResult {
  packingList: string[];
  metadata: {
    contextVersion: string;
    promptVersion: string;
    model: string;
    contextFingerprint: string;
  };
}
