import { z } from "zod";

export type JsonSchema = Record<string, unknown>;

export const aiBudgetTiers = ["budget", "standard", "premium", "luxury"] as const;
export const riskLevels = ["low", "medium", "high"] as const;
export const timeOfDayValues = ["morning", "afternoon", "evening"] as const;

export const compactStringSchema = (fieldName: string, max = 160) =>
  z
    .string({
      required_error: `${fieldName} is required`,
      invalid_type_error: `${fieldName} must be a string`
    })
    .trim()
    .min(1, `${fieldName} cannot be empty`)
    .max(max, `${fieldName} cannot exceed ${max} characters`);

export const nonNegativeCostSchema = (fieldName: string) =>
  z.coerce
    .number({
      required_error: `${fieldName} is required`,
      invalid_type_error: `${fieldName} must be a number`
    })
    .min(0, `${fieldName} cannot be negative`);

export const jsonStringSchema = { type: "string" } as const;
export const jsonNumberSchema = { type: "number" } as const;
export const jsonIntegerSchema = { type: "integer" } as const;

export const strictObject = (
  properties: Record<string, unknown>,
  required: string[]
): JsonSchema => ({
  type: "object",
  additionalProperties: false,
  properties,
  required
});
