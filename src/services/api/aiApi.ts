import { apiClient, type RetryOptions } from "./apiClient";
import type {
  BudgetTier,
  CreateTripPayload,
  TripItineraryDay
} from "./tripApi";

export type TripPace = "relaxed" | "balanced" | "packed";

export interface TravelersPayload {
  adults?: number;
  children?: number;
}

export interface GenerateTripPlanPayload {
  destination: string;
  durationDays: number;
  budgetTier: BudgetTier;
  interests: string[];
  travelers?: TravelersPayload;
  origin?: string;
  travelMonth?: string;
  currency?: string;
  pace?: TripPace;
  dietaryPreferences?: string[];
  accessibilityNeeds?: string[];
  notes?: string;
}

export interface RegenerateDayPayload extends GenerateTripPlanPayload {
  day: number;
  dayFocus?: string;
}

export type GeneratePackingListPayload = GenerateTripPlanPayload;

export interface AiGenerationMetadata {
  contextVersion: string;
  promptVersion: string;
  model: string;
  contextFingerprint: string;
}

export interface TripPlanGenerationResult {
  trip: CreateTripPayload;
  metadata: AiGenerationMetadata;
}

export interface DayRegenerationResult {
  day: TripItineraryDay;
  metadata: AiGenerationMetadata;
}

export interface PackingListGenerationResult {
  packingList: string[];
  metadata: AiGenerationMetadata;
}

const AI_REQUEST_TIMEOUT_MS = 75_000;

const AI_GENERATION_RETRY: Partial<RetryOptions> = {
  attempts: 2,
  baseDelayMs: 1_000,
  maxDelayMs: 4_000,
  retryableMethods: ["POST"],
  retryableStatuses: [408, 429, 500, 502, 503, 504],
  jitter: true
};

export const aiApi = {
  generateTripPlan(payload: GenerateTripPlanPayload) {
    return apiClient.post<TripPlanGenerationResult, GenerateTripPlanPayload>(
      "/trips/generate",
      payload,
      {
        retry: AI_GENERATION_RETRY,
        timeoutMs: AI_REQUEST_TIMEOUT_MS
      }
    );
  },

  regenerateDay(payload: RegenerateDayPayload) {
    return apiClient.post<DayRegenerationResult, RegenerateDayPayload>(
      "/trips/generate/day",
      payload,
      {
        retry: AI_GENERATION_RETRY,
        timeoutMs: AI_REQUEST_TIMEOUT_MS
      }
    );
  },

  generatePackingList(payload: GeneratePackingListPayload) {
    return apiClient.post<
      PackingListGenerationResult,
      GeneratePackingListPayload
    >("/trips/generate/packing-list", payload, {
      retry: AI_GENERATION_RETRY,
      timeoutMs: AI_REQUEST_TIMEOUT_MS
    });
  }
};
