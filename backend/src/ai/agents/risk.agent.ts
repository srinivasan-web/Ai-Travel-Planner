import type { AiTravelContext } from "../context/travelContextBuilder";
import { buildRiskAgentPrompt } from "../prompts";
import { riskJsonSchema, riskSchema, type RiskAgentOutput } from "../schemas";
import type { AiAgent } from "./types";

export const riskAgent: AiAgent<AiTravelContext, RiskAgentOutput> = {
  id: "risk",
  name: "Risk Agent",
  tokenBudget: 300,
  maxOutputTokens: 1024,
  jsonSchema: riskJsonSchema,
  buildPrompt: buildRiskAgentPrompt,
  validate: (payload) => riskSchema.parse(payload)
};
