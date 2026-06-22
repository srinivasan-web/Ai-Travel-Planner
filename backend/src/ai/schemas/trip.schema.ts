import { z } from "zod";
import {
  compactStringSchema,
  jsonIntegerSchema,
  jsonNumberSchema,
  jsonStringSchema,
  strictObject
} from "./common.schema";

export const travelActivitySchema = z
  .object({
    title: compactStringSchema("Activity title", 120),
    description: compactStringSchema("Activity description", 300),
    location: compactStringSchema("Activity location", 160),
    estimatedCost: z.coerce.number().min(0).max(100000)
  })
  .strict();

export const tripDayPlanSchema = z
  .object({
    day: z.coerce.number().int().min(1).max(30),
    title: compactStringSchema("Day title", 140),
    summary: compactStringSchema("Day summary", 500),
    morning: z.array(travelActivitySchema).min(1).max(3),
    afternoon: z.array(travelActivitySchema).min(1).max(3),
    evening: z.array(travelActivitySchema).min(1).max(3),
    estimatedCost: z.coerce.number().min(0).max(100000)
  })
  .strict();

export const tripSchema = z
  .object({
    itinerary: z.array(tripDayPlanSchema).min(1).max(30)
  })
  .strict();

const travelActivityJsonSchema = strictObject(
  {
    title: jsonStringSchema,
    description: jsonStringSchema,
    location: jsonStringSchema,
    estimatedCost: jsonNumberSchema
  },
  ["title", "description", "location", "estimatedCost"]
);

const tripDayJsonSchema = strictObject(
  {
    day: jsonIntegerSchema,
    title: jsonStringSchema,
    summary: jsonStringSchema,
    morning: {
      type: "array",
      minItems: 1,
      maxItems: 3,
      items: travelActivityJsonSchema
    },
    afternoon: {
      type: "array",
      minItems: 1,
      maxItems: 3,
      items: travelActivityJsonSchema
    },
    evening: {
      type: "array",
      minItems: 1,
      maxItems: 3,
      items: travelActivityJsonSchema
    },
    estimatedCost: jsonNumberSchema
  },
  ["day", "title", "summary", "morning", "afternoon", "evening", "estimatedCost"]
);

export const tripJsonSchema = strictObject(
  {
    itinerary: {
      type: "array",
      minItems: 1,
      maxItems: 30,
      items: tripDayJsonSchema
    }
  },
  ["itinerary"]
);

export type TravelActivityOutput = z.infer<typeof travelActivitySchema>;
export type TripDayPlanOutput = z.infer<typeof tripDayPlanSchema>;
export type TripAgentOutput = z.infer<typeof tripSchema>;
