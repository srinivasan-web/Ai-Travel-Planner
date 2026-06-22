import type { AiTravelContext } from "../context/travelContextBuilder";
import { buildHotelAgentPrompt } from "../prompts";
import { hotelJsonSchema, hotelSchema, type HotelAgentOutput } from "../schemas";
import type { AiAgent } from "./types";

export const hotelAgent: AiAgent<AiTravelContext, HotelAgentOutput> = {
  id: "hotel",
  name: "Hotel Agent",
  tokenBudget: 300,
  maxOutputTokens: 1536,
  jsonSchema: hotelJsonSchema,
  buildPrompt: buildHotelAgentPrompt,
  validate: (payload) => hotelSchema.parse(payload)
};
