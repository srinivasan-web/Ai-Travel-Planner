import { z } from "zod";
import {
  compactStringSchema,
  jsonNumberSchema,
  jsonStringSchema,
  strictObject
} from "./common.schema";

export const hotelRecommendationSchema = z
  .object({
    name: compactStringSchema("Hotel name", 160),
    rating: z.coerce.number().min(0).max(5),
    reason: compactStringSchema("Hotel reason", 300),
    cost: z.coerce.number().min(0).max(100000)
  })
  .strict();

export const hotelSchema = z
  .object({
    budgetHotels: z.array(hotelRecommendationSchema).min(1).max(4),
    midHotels: z.array(hotelRecommendationSchema).min(1).max(4),
    luxuryHotels: z.array(hotelRecommendationSchema).min(1).max(4)
  })
  .strict();

const hotelRecommendationJsonSchema = strictObject(
  {
    name: jsonStringSchema,
    rating: jsonNumberSchema,
    reason: jsonStringSchema,
    cost: jsonNumberSchema
  },
  ["name", "rating", "reason", "cost"]
);

export const hotelJsonSchema = strictObject(
  {
    budgetHotels: {
      type: "array",
      minItems: 1,
      maxItems: 4,
      items: hotelRecommendationJsonSchema
    },
    midHotels: {
      type: "array",
      minItems: 1,
      maxItems: 4,
      items: hotelRecommendationJsonSchema
    },
    luxuryHotels: {
      type: "array",
      minItems: 1,
      maxItems: 4,
      items: hotelRecommendationJsonSchema
    }
  },
  ["budgetHotels", "midHotels", "luxuryHotels"]
);

export type HotelRecommendationOutput = z.infer<typeof hotelRecommendationSchema>;
export type HotelAgentOutput = z.infer<typeof hotelSchema>;
