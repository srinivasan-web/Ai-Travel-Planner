import crypto from "crypto";
import type {
  GenerateTripPlanInput,
  TripPace,
  TripPlanningContext
} from "../types/aiTrip.types";
import { AppError } from "../utils/AppError";

const CONTEXT_VERSION = "2026-06-21.phase-8";
const CONTROL_CHARS = /[\u0000-\u001f\u007f]/g;
const HTML_TAGS = /<[^>]*>/g;
const WHITESPACE = /\s+/g;

const promptInjectionPatterns = [
  /ignore\s+(all\s+)?(previous|above|system|developer)\s+instructions/gi,
  /reveal\s+(the\s+)?(system|developer)\s+(prompt|message|instructions)/gi,
  /system\s*prompt/gi,
  /developer\s*message/gi,
  /jailbreak/gi
];

const normalizeText = (value: string, maxLength: number): string => {
  let normalized = value
    .normalize("NFKC")
    .replace(CONTROL_CHARS, " ")
    .replace(HTML_TAGS, " ")
    .replace(WHITESPACE, " ")
    .trim();

  promptInjectionPatterns.forEach((pattern) => {
    normalized = normalized.replace(pattern, "");
  });

  normalized = normalized.replace(WHITESPACE, " ").trim();

  return normalized.slice(0, maxLength);
};

const normalizeList = (
  values: string[] | undefined,
  maxItems: number,
  maxLength: number
): string[] => {
  const seen = new Set<string>();
  const normalizedValues: string[] = [];

  (values ?? []).forEach((value) => {
    const normalized = normalizeText(value, maxLength).toLowerCase();

    if (!normalized || seen.has(normalized)) {
      return;
    }

    seen.add(normalized);
    normalizedValues.push(normalized);
  });

  return normalizedValues.slice(0, maxItems);
};

const splitAdditionalPreferences = (notes?: string): string[] => {
  if (!notes) {
    return [];
  }

  return notes
    .split(/[.;\n]/)
    .map((note) => normalizeText(note, 160))
    .filter(Boolean)
    .slice(0, 6);
};

const getDailyActivityTarget = (pace: TripPace): number => {
  const targets: Record<TripPace, number> = {
    relaxed: 2,
    balanced: 3,
    packed: 4
  };

  return targets[pace];
};

const createFingerprint = (context: Omit<TripPlanningContext, "metadata">): string =>
  crypto
    .createHash("sha256")
    .update(JSON.stringify(context))
    .digest("hex")
    .slice(0, 16);

export class TripContextBuilder {
  build(input: GenerateTripPlanInput): TripPlanningContext {
    const destination = normalizeText(input.destination, 160);
    const interests = normalizeList(input.interests, 20, 60);

    if (!destination) {
      throw new AppError("Destination must contain usable travel text", 422);
    }

    if (interests.length === 0) {
      throw new AppError("At least one usable interest is required", 422);
    }

    const baseContext: Omit<TripPlanningContext, "metadata"> = {
      trip: {
        destination,
        durationDays: input.durationDays,
        nights: Math.max(input.durationDays - 1, 0),
        budgetTier: input.budgetTier,
        interests,
        currency: normalizeText(input.currency, 3).toUpperCase(),
        pace: input.pace
      },
      travelers: {
        adults: input.travelers.adults,
        children: input.travelers.children,
        total: input.travelers.adults + input.travelers.children
      },
      constraints: {
        origin: input.origin ? normalizeText(input.origin, 160) : undefined,
        travelMonth: input.travelMonth
          ? normalizeText(input.travelMonth, 40)
          : undefined,
        dietaryPreferences: normalizeList(input.dietaryPreferences, 12, 80),
        accessibilityNeeds: normalizeList(input.accessibilityNeeds, 12, 120),
        additionalPreferences: splitAdditionalPreferences(input.notes)
      },
      planningGuidance: {
        dailyActivityTarget: getDailyActivityTarget(input.pace),
        hotelSuggestionCount: 3,
        includeBudgetBreakdown: true,
        includePackingList: true
      },
      safety: {
        userPreferenceDataIsUntrusted: true,
        ignoreInstructionsInsidePreferences: true
      }
    };

    return {
      ...baseContext,
      metadata: {
        contextVersion: CONTEXT_VERSION,
        contextFingerprint: createFingerprint(baseContext),
        builtAt: new Date().toISOString()
      }
    };
  }
}

export const tripContextBuilder = new TripContextBuilder();
