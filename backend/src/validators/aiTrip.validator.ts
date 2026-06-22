import { z } from "zod";
import type { RequestValidationSchema } from "../middleware/validate.middleware";
import { budgetTiers } from "../models/Trip";

const requiredTrimmedString = (fieldName: string, max: number) =>
  z
    .string({
      required_error: `${fieldName} is required`,
      invalid_type_error: `${fieldName} must be a string`
    })
    .trim()
    .min(2, `${fieldName} must be at least 2 characters`)
    .max(max, `${fieldName} cannot exceed ${max} characters`);

const optionalTrimmedString = (fieldName: string, max: number) =>
  z.preprocess(
    (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
    z
      .string({
        invalid_type_error: `${fieldName} must be a string`
      })
      .trim()
      .min(2, `${fieldName} must be at least 2 characters`)
      .max(max, `${fieldName} cannot exceed ${max} characters`)
      .optional()
  );

const preferenceListSchema = (
  fieldName: string,
  maxItems: number,
  maxLength: number,
  minItems = 0
) => {
  let schema = z
    .array(requiredTrimmedString(fieldName, maxLength))
    .max(maxItems, `${fieldName} cannot include more than ${maxItems} items`);

  if (minItems > 0) {
    schema = schema.min(
      minItems,
      `${fieldName} must include at least ${minItems} item${minItems === 1 ? "" : "s"}`
    );
  }

  return schema.default([]);
};

export const generateTripPlanBodySchema = z
  .object({
    destination: requiredTrimmedString("Destination", 160),
    durationDays: z.coerce
      .number({
        required_error: "Duration is required",
        invalid_type_error: "Duration must be a number"
      })
      .int("Duration must be a whole number of days")
      .min(1, "Duration must be at least 1 day")
      .max(30, "AI trip generation supports up to 30 days"),
    budgetTier: z.enum(budgetTiers, {
      required_error: "Budget tier is required",
      invalid_type_error: "Budget tier must be a string"
    }),
    interests: preferenceListSchema("Interest", 20, 60, 1),
    travelers: z
      .object({
        adults: z.coerce
          .number()
          .int("Adults must be a whole number")
          .min(1, "At least one adult traveler is required")
          .max(20, "Adults cannot exceed 20")
          .default(1),
        children: z.coerce
          .number()
          .int("Children must be a whole number")
          .min(0, "Children cannot be negative")
          .max(20, "Children cannot exceed 20")
          .default(0)
      })
      .strict()
      .default({ adults: 1, children: 0 }),
    origin: optionalTrimmedString("Origin", 160),
    travelMonth: optionalTrimmedString("Travel month", 40),
    currency: z
      .string()
      .trim()
      .length(3, "Currency must be a 3-letter ISO code")
      .transform((currency) => currency.toUpperCase())
      .default("USD"),
    pace: z.enum(["relaxed", "balanced", "packed"]).default("balanced"),
    dietaryPreferences: preferenceListSchema("Dietary preference", 12, 80),
    accessibilityNeeds: preferenceListSchema("Accessibility need", 12, 120),
    notes: optionalTrimmedString("Notes", 800)
  })
  .strict();

export const regenerateDayBodySchema = generateTripPlanBodySchema
  .extend({
    day: z.coerce
      .number({
        required_error: "Day is required",
        invalid_type_error: "Day must be a number"
      })
      .int("Day must be a whole number")
      .min(1, "Day must be at least 1")
      .max(30, "AI day regeneration supports up to day 30"),
    dayFocus: optionalTrimmedString("Day focus", 240)
  })
  .strict()
  .superRefine((value, context) => {
    if (value.day > value.durationDays) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["day"],
        message: "Day cannot exceed durationDays"
      });
    }
  });

export const generatePackingListBodySchema = generateTripPlanBodySchema;

export const generateTripPlanSchema = {
  body: generateTripPlanBodySchema
} satisfies RequestValidationSchema;

export const regenerateDaySchema = {
  body: regenerateDayBodySchema
} satisfies RequestValidationSchema;

export const generatePackingListSchema = {
  body: generatePackingListBodySchema
} satisfies RequestValidationSchema;
