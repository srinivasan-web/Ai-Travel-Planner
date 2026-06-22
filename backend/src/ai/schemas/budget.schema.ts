import { z } from "zod";
import {
  compactStringSchema,
  jsonNumberSchema,
  jsonStringSchema,
  nonNegativeCostSchema,
  strictObject
} from "./common.schema";

export const budgetSchema = z
  .object({
    currency: compactStringSchema("Currency", 3).transform((value) =>
      value.toUpperCase()
    ),
    flights: nonNegativeCostSchema("Flights"),
    hotels: nonNegativeCostSchema("Hotels"),
    food: nonNegativeCostSchema("Food"),
    transport: nonNegativeCostSchema("Transport"),
    activities: nonNegativeCostSchema("Activities"),
    total: nonNegativeCostSchema("Total")
  })
  .strict()
  .superRefine((value, context) => {
    const subtotal =
      value.flights + value.hotels + value.food + value.transport + value.activities;

    if (value.total < subtotal * 0.8 || value.total > subtotal * 1.2) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["total"],
        message: "Total should roughly match the category subtotal"
      });
    }
  });

export const budgetJsonSchema = strictObject(
  {
    currency: jsonStringSchema,
    flights: jsonNumberSchema,
    hotels: jsonNumberSchema,
    food: jsonNumberSchema,
    transport: jsonNumberSchema,
    activities: jsonNumberSchema,
    total: jsonNumberSchema
  },
  ["currency", "flights", "hotels", "food", "transport", "activities", "total"]
);

export type BudgetAgentOutput = z.infer<typeof budgetSchema>;
