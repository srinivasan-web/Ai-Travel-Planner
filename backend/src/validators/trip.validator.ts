import { z } from "zod";
import type { RequestValidationSchema } from "../middleware/validate.middleware";
import { budgetTiers } from "../models/Trip";
import { objectIdSchema } from "./common.validator";

const sortFields = [
  "createdAt",
  "-createdAt",
  "destination",
  "-destination",
  "durationDays",
  "-durationDays",
  "budgetTier",
  "-budgetTier"
] as const;

const optionalTrimmedString = (max: number) =>
  z.preprocess(
    (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
    z.string().trim().max(max).optional()
  );

const requiredTrimmedString = (fieldName: string, max: number) =>
  z
    .string({
      required_error: `${fieldName} is required`,
      invalid_type_error: `${fieldName} must be a string`
    })
    .trim()
    .min(2, `${fieldName} must be at least 2 characters`)
    .max(max, `${fieldName} cannot exceed ${max} characters`);

const nonNegativeNumber = (fieldName: string) =>
  z.coerce
    .number({
      required_error: `${fieldName} is required`,
      invalid_type_error: `${fieldName} must be a number`
    })
    .min(0, `${fieldName} cannot be negative`);

const optionalNonNegativeNumber = (fieldName: string) =>
  z.coerce.number().min(0, `${fieldName} cannot be negative`).optional();

const activitySchema = z
  .object({
    timeOfDay: z.enum(["morning", "afternoon", "evening", "night"]).optional(),
    title: requiredTrimmedString("Activity title", 120),
    description: optionalTrimmedString(1000),
    location: optionalTrimmedString(160),
    estimatedCost: optionalNonNegativeNumber("Activity estimated cost")
  })
  .strict();

const itineraryDaySchema = z
  .object({
    day: z.coerce
      .number({
        required_error: "Itinerary day is required",
        invalid_type_error: "Itinerary day must be a number"
      })
      .int("Itinerary day must be a whole number")
      .min(1, "Itinerary day must be at least 1")
      .max(90, "Itinerary day cannot exceed 90"),
    title: requiredTrimmedString("Itinerary title", 140),
    summary: optionalTrimmedString(1000),
    activities: z.array(activitySchema).max(20).default([])
  })
  .strict();

const budgetBreakdownSchema = z
  .object({
    hotels: optionalNonNegativeNumber("Hotels budget"),
    food: optionalNonNegativeNumber("Food budget"),
    transport: optionalNonNegativeNumber("Transport budget"),
    activities: optionalNonNegativeNumber("Activities budget"),
    miscellaneous: optionalNonNegativeNumber("Miscellaneous budget")
  })
  .strict();

const estimatedBudgetSchema = z
  .object({
    currency: z
      .string({
        required_error: "Budget currency is required",
        invalid_type_error: "Budget currency must be a string"
      })
      .trim()
      .length(3, "Budget currency must be a 3-letter ISO code")
      .transform((currency) => currency.toUpperCase()),
    total: nonNegativeNumber("Estimated budget total"),
    breakdown: budgetBreakdownSchema.optional()
  })
  .strict();

const hotelSchema = z
  .object({
    name: requiredTrimmedString("Hotel name", 160),
    area: optionalTrimmedString(160),
    nightlyRate: optionalNonNegativeNumber("Hotel nightly rate"),
    rating: z.coerce
      .number()
      .min(0, "Hotel rating cannot be below 0")
      .max(5, "Hotel rating cannot exceed 5")
      .optional(),
    bookingUrl: z.preprocess(
      (value) =>
        typeof value === "string" && value.trim() === "" ? undefined : value,
      z.string().trim().url("Booking URL must be a valid URL").max(2048).optional()
    ),
    notes: optionalTrimmedString(1000)
  })
  .strict();

const interestsSchema = z
  .array(requiredTrimmedString("Interest", 60))
  .min(1, "Trip must include at least one interest")
  .max(20, "Trip cannot include more than 20 interests")
  .transform((interests) =>
    Array.from(new Set(interests.map((interest) => interest.toLowerCase())))
  );

const packingListSchema = z
  .array(requiredTrimmedString("Packing list item", 100))
  .max(100, "Packing list cannot exceed 100 items")
  .transform((items) => Array.from(new Set(items)));

const tripPayloadShape = {
  destination: requiredTrimmedString("Destination", 160),
  durationDays: z.coerce
    .number({
      required_error: "Duration is required",
      invalid_type_error: "Duration must be a number"
    })
    .int("Duration must be a whole number of days")
    .min(1, "Duration must be at least 1 day")
    .max(90, "Duration cannot exceed 90 days"),
  budgetTier: z.enum(budgetTiers, {
    required_error: "Budget tier is required",
    invalid_type_error: "Budget tier must be a string"
  }),
  interests: interestsSchema,
  itinerary: z.array(itineraryDaySchema).max(90, "Itinerary cannot exceed 90 days"),
  estimatedBudget: estimatedBudgetSchema,
  hotels: z.array(hotelSchema).max(25, "Trip cannot include more than 25 hotels"),
  packingList: packingListSchema
};

const validateItineraryDuration = (
  value: { durationDays?: number; itinerary?: { day: number }[] },
  context: z.RefinementCtx
) => {
  if (typeof value.durationDays !== "number" || !value.itinerary) {
    return;
  }

  if (value.itinerary.length > value.durationDays) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["itinerary"],
      message: "Itinerary cannot contain more days than durationDays"
    });
  }

  const invalidDay = value.itinerary.find((entry) => entry.day > value.durationDays!);

  if (invalidDay) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["itinerary"],
      message: `Itinerary day ${invalidDay.day} cannot exceed durationDays`
    });
  }
};

export const createTripBodySchema = z
  .object({
    ...tripPayloadShape,
    itinerary: tripPayloadShape.itinerary.default([]),
    hotels: tripPayloadShape.hotels.default([]),
    packingList: tripPayloadShape.packingList.default([])
  })
  .strict()
  .superRefine(validateItineraryDuration);

export const updateTripBodySchema = z
  .object(tripPayloadShape)
  .partial()
  .strict()
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one trip field is required"
  })
  .superRefine(validateItineraryDuration);

export const listTripsQuerySchema = z
  .object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(20),
    sort: z.enum(sortFields).default("-createdAt"),
    destination: optionalTrimmedString(160),
    budgetTier: z.enum(budgetTiers).optional(),
    search: optionalTrimmedString(120)
  })
  .strict();

export const tripIdParamsSchema = z.object({
  id: objectIdSchema
});

export const createTripSchema = {
  body: createTripBodySchema
} satisfies RequestValidationSchema;

export const updateTripSchema = {
  params: tripIdParamsSchema,
  body: updateTripBodySchema
} satisfies RequestValidationSchema;

export const getTripByIdSchema = {
  params: tripIdParamsSchema
} satisfies RequestValidationSchema;

export const deleteTripSchema = getTripByIdSchema;

export const listTripsSchema = {
  query: listTripsQuerySchema
} satisfies RequestValidationSchema;
