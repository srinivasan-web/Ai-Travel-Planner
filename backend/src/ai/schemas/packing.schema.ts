import { z } from "zod";
import { compactStringSchema, jsonStringSchema, strictObject } from "./common.schema";

const packingItemsSchema = (fieldName: string) =>
  z
    .array(compactStringSchema(fieldName, 80))
    .min(1)
    .max(12)
    .transform((items) => Array.from(new Set(items)));

export const packingSchema = z
  .object({
    documents: packingItemsSchema("Document"),
    clothing: packingItemsSchema("Clothing"),
    gear: packingItemsSchema("Gear"),
    electronics: packingItemsSchema("Electronic"),
    medical: packingItemsSchema("Medical item")
  })
  .strict();

const packingItemsJsonSchema = {
  type: "array",
  minItems: 1,
  maxItems: 12,
  items: jsonStringSchema
} as const;

export const packingJsonSchema = strictObject(
  {
    documents: packingItemsJsonSchema,
    clothing: packingItemsJsonSchema,
    gear: packingItemsJsonSchema,
    electronics: packingItemsJsonSchema,
    medical: packingItemsJsonSchema
  },
  ["documents", "clothing", "gear", "electronics", "medical"]
);

export type PackingAgentOutput = z.infer<typeof packingSchema>;
