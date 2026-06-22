import type { AiTravelContext } from "../context/travelContextBuilder";
import { buildTravelAgentPrompt } from "../prompts";
import { tripJsonSchema, tripSchema, type TripAgentOutput } from "../schemas";
import type { AiAgent } from "./types";

export const travelAgent: AiAgent<AiTravelContext, TripAgentOutput> = {
  id: "travel",
  name: "Travel Agent",
  tokenBudget: 700,
  maxOutputTokens: 4096,
  jsonSchema: tripJsonSchema,
  buildPrompt: buildTravelAgentPrompt,
  validate: (payload) => tripSchema.parse(payload)
};
