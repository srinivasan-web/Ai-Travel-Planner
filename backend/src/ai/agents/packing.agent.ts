import type { AiTravelContext } from "../context/travelContextBuilder";
import { buildPackingAgentPrompt } from "../prompts";
import {
  packingJsonSchema,
  packingSchema,
  type PackingAgentOutput
} from "../schemas";
import type { AiAgent } from "./types";

export const packingAgent: AiAgent<AiTravelContext, PackingAgentOutput> = {
  id: "packing",
  name: "Packing Agent",
  tokenBudget: 300,
  maxOutputTokens: 1024,
  jsonSchema: packingJsonSchema,
  buildPrompt: buildPackingAgentPrompt,
  validate: (payload) => packingSchema.parse(payload)
};
