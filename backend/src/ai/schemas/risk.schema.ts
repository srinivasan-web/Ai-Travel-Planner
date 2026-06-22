import { z } from "zod";
import {
  jsonNumberSchema,
  jsonStringSchema,
  riskLevels,
  strictObject
} from "./common.schema";

export const riskItemSchema = z
  .object({
    level: z.enum(riskLevels),
    score: z.coerce.number().min(0).max(100),
    reason: z.string().trim().min(1).max(260)
  })
  .strict();

export const riskSchema = z
  .object({
    weatherRisk: riskItemSchema,
    crowdRisk: riskItemSchema,
    budgetRisk: riskItemSchema,
    safetyRisk: riskItemSchema,
    overallScore: z.coerce.number().min(0).max(100),
    recommendations: z.array(z.string().trim().min(1).max(160)).min(1).max(8)
  })
  .strict();

const riskItemJsonSchema = strictObject(
  {
    level: { type: "string", enum: riskLevels },
    score: jsonNumberSchema,
    reason: jsonStringSchema
  },
  ["level", "score", "reason"]
);

export const riskJsonSchema = strictObject(
  {
    weatherRisk: riskItemJsonSchema,
    crowdRisk: riskItemJsonSchema,
    budgetRisk: riskItemJsonSchema,
    safetyRisk: riskItemJsonSchema,
    overallScore: jsonNumberSchema,
    recommendations: {
      type: "array",
      minItems: 1,
      maxItems: 8,
      items: jsonStringSchema
    }
  },
  [
    "weatherRisk",
    "crowdRisk",
    "budgetRisk",
    "safetyRisk",
    "overallScore",
    "recommendations"
  ]
);

export type RiskAgentOutput = z.infer<typeof riskSchema>;
