import crypto from "crypto";
import type {
  GenerateTripPlanInput,
  TravelContext
} from "../types/aiTrip.types";
import { AppError } from "../utils/AppError";

const CONTEXT_VERSION = "travel-context.v1";
const MAX_DESTINATION_LENGTH = 80;
const MAX_INTERESTS = 10;
const MAX_INTEREST_LENGTH = 40;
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

const removeNoise = (value: string): string => {
  let normalized = value
    .normalize("NFKC")
    .replace(CONTROL_CHARS, " ")
    .replace(HTML_TAGS, " ")
    .replace(WHITESPACE, " ")
    .trim();

  promptInjectionPatterns.forEach((pattern) => {
    normalized = normalized.replace(pattern, "");
  });

  return normalized.replace(WHITESPACE, " ").trim();
};

const normalizeText = (
  value: string,
  maxLength: number,
  lowercase = false
): string => {
  const normalized = removeNoise(value).slice(0, maxLength).trim();

  return lowercase ? normalized.toLowerCase() : normalized;
};

const normalizeInterests = (interests: string[]): string[] => {
  const seen = new Set<string>();
  const normalizedInterests: string[] = [];

  interests.forEach((interest) => {
    const normalized = normalizeText(interest, MAX_INTEREST_LENGTH, true);

    if (!normalized || seen.has(normalized)) {
      return;
    }

    seen.add(normalized);
    normalizedInterests.push(normalized);
  });

  return normalizedInterests.slice(0, MAX_INTERESTS);
};

export class ContextBuilder {
  readonly version = CONTEXT_VERSION;

  build(input: GenerateTripPlanInput): TravelContext {
    const destination = normalizeText(input.destination, MAX_DESTINATION_LENGTH);
    const interests = normalizeInterests(input.interests);

    if (!destination) {
      throw new AppError("Destination must contain usable travel text", 422);
    }

    if (interests.length === 0) {
      throw new AppError("At least one usable interest is required", 422);
    }

    return {
      destination,
      duration: input.durationDays,
      budgetTier: input.budgetTier,
      interests
    };
  }

  fingerprint(context: TravelContext): string {
    return crypto
      .createHash("sha256")
      .update(JSON.stringify(context))
      .digest("hex")
      .slice(0, 16);
  }
}

export const contextBuilder = new ContextBuilder();
