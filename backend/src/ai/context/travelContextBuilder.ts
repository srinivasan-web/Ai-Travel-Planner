import crypto from "crypto";
import type { BudgetTier } from "../../models/Trip";
import { AppError } from "../../utils/AppError";
import {
  compressContextWithReport,
  type CompressionReport
} from "./compressContext";

export type AiBudgetTier = BudgetTier;
export type AiTripPace = "relaxed" | "balanced" | "packed";

export interface TravelContextInput {
  destination?: unknown;
  durationDays?: unknown;
  days?: unknown;
  budgetTier?: unknown;
  budget?: unknown;
  interests?: unknown;
  currency?: unknown;
  pace?: unknown;
  travelMonth?: unknown;
  month?: unknown;
  season?: unknown;
  weather?: unknown;
  activities?: unknown;
  travelers?: unknown;
  origin?: unknown;
  dietaryPreferences?: unknown;
  dietary?: unknown;
  accessibilityNeeds?: unknown;
  accessibility?: unknown;
  notes?: unknown;
  [key: string]: unknown;
}

export interface AiTravelContext {
  destination: string;
  days: number;
  budgetTier: AiBudgetTier;
  interests: string[];
  currency?: string;
  pace?: AiTripPace;
  month?: string;
  season?: string;
  weather?: string;
  activities?: string[];
  travelers?: number;
  origin?: string;
  dietary?: string[];
  accessibility?: string[];
}

export interface BuiltTravelContext {
  context: AiTravelContext;
  compression: CompressionReport<AiTravelContext>;
  fingerprint: string;
  version: string;
}

export interface TravelContextBuildOptions {
  requireDays?: boolean;
  requireInterests?: boolean;
  defaultDays?: number;
  defaultInterests?: string[];
}

const CONTEXT_VERSION = "ai-core-context.v1";
const CONTROL_CHARS = /[\u0000-\u001f\u007f]/g;
const HTML_TAGS = /<[^>]*>/g;
const WHITESPACE = /\s+/g;

const promptInjectionPatterns = [
  /ignore\s+(all\s+)?(previous|above|system|developer)\s+instructions/gi,
  /reveal\s+(the\s+)?(system|developer)\s+(prompt|message|instructions)/gi,
  /you\s+are\s+now\s+/gi,
  /act\s+as\s+/gi,
  /system\s*prompt/gi,
  /developer\s*message/gi,
  /jailbreak/gi
];

const budgetAliases: Record<string, AiBudgetTier> = {
  cheap: "budget",
  low: "budget",
  budget: "budget",
  medium: "standard",
  mid: "standard",
  moderate: "standard",
  standard: "standard",
  premium: "premium",
  high: "premium",
  luxury: "luxury",
  luxe: "luxury"
};

const normalizeText = (value: unknown, maxLength: number): string | undefined => {
  if (typeof value !== "string") {
    return undefined;
  }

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

  return normalized ? normalized.slice(0, maxLength) : undefined;
};

const normalizeList = (
  value: unknown,
  maxItems: number,
  maxLength: number
): string[] => {
  if (!Array.isArray(value)) {
    return [];
  }

  const seen = new Set<string>();
  const normalized: string[] = [];

  value.forEach((entry) => {
    const text = normalizeText(entry, maxLength)?.toLowerCase();

    if (!text || seen.has(text)) {
      return;
    }

    seen.add(text);
    normalized.push(text);
  });

  return normalized.slice(0, maxItems);
};

const normalizeDays = (
  input: TravelContextInput,
  defaultDays?: number
): number => {
  const rawValue = input.durationDays ?? input.days;

  if (rawValue === undefined || rawValue === null || rawValue === "") {
    if (defaultDays !== undefined) {
      return defaultDays;
    }

    throw new AppError("AI context requires days between 1 and 30", 422);
  }

  const days = Number(rawValue);

  if (!Number.isInteger(days) || days < 1 || days > 30) {
    throw new AppError("AI context requires days between 1 and 30", 422);
  }

  return days;
};

const normalizeBudget = (input: TravelContextInput): AiBudgetTier => {
  const rawBudget = normalizeText(input.budgetTier ?? input.budget, 40)?.toLowerCase();
  const budgetTier = rawBudget ? budgetAliases[rawBudget] : undefined;

  if (!budgetTier) {
    throw new AppError("AI context requires a valid budget tier", 422);
  }

  return budgetTier;
};

const normalizePace = (value: unknown): AiTripPace | undefined => {
  const pace = normalizeText(value, 20)?.toLowerCase();

  if (pace === "relaxed" || pace === "balanced" || pace === "packed") {
    return pace;
  }

  return undefined;
};

const getTravelerCount = (value: unknown): number | undefined => {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return undefined;
  }

  const travelers = value as { adults?: unknown; children?: unknown; total?: unknown };
  const total = Number(travelers.total);
  const adults = Number(travelers.adults);
  const children = Number(travelers.children);

  if (Number.isInteger(total) && total > 1) {
    return total;
  }

  if (Number.isInteger(adults) && adults > 0) {
    const childCount = Number.isInteger(children) && children > 0 ? children : 0;
    const count = adults + childCount;

    return count > 1 ? count : undefined;
  }

  return undefined;
};

const splitNotes = (value: unknown): string[] =>
  (normalizeText(value, 500) ?? "")
    .split(/[.;\n]/)
    .map((note) => note.trim().toLowerCase())
    .filter(Boolean)
    .slice(0, 4);

const fingerprint = (context: AiTravelContext): string =>
  crypto
    .createHash("sha256")
    .update(JSON.stringify(context))
    .digest("hex")
    .slice(0, 16);

export class TravelContextBuilder {
  readonly version = CONTEXT_VERSION;

  build(
    input: TravelContextInput,
    options: TravelContextBuildOptions = {}
  ): BuiltTravelContext {
    const requireDays = options.requireDays ?? true;
    const requireInterests = options.requireInterests ?? true;
    const defaultDays = requireDays ? options.defaultDays : options.defaultDays ?? 1;
    const destination = normalizeText(input.destination, 120);
    const normalizedInterests = normalizeList(input.interests, 12, 40);
    const interests =
      normalizedInterests.length > 0
        ? normalizedInterests
        : options.defaultInterests ?? [];

    if (!destination) {
      throw new AppError("AI context requires a usable destination", 422);
    }

    if (requireInterests && interests.length === 0) {
      throw new AppError("AI context requires at least one usable interest", 422);
    }

    const rawContext = {
      destination,
      days: normalizeDays(input, defaultDays),
      budgetTier: normalizeBudget(input),
      interests,
      currency: normalizeText(input.currency, 3)?.toUpperCase(),
      pace: normalizePace(input.pace),
      month: normalizeText(input.travelMonth ?? input.month, 40),
      season: normalizeText(input.season, 40),
      weather: normalizeText(input.weather, 80),
      activities: [
        ...normalizeList(input.activities, 12, 50),
        ...splitNotes(input.notes)
      ],
      travelers: getTravelerCount(input.travelers),
      origin: normalizeText(input.origin, 120),
      dietary: normalizeList(input.dietaryPreferences ?? input.dietary, 8, 50),
      accessibility: normalizeList(
        input.accessibilityNeeds ?? input.accessibility,
        8,
        80
      )
    };

    const compression = compressContextWithReport<AiTravelContext>(rawContext);

    return {
      context: compression.context,
      compression,
      fingerprint: fingerprint(compression.context),
      version: this.version
    };
  }
}

export const travelContextBuilder = new TravelContextBuilder();
