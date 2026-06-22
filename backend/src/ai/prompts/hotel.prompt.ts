import type { AiTravelContext } from "../context/travelContextBuilder";
import { pickPromptContext, renderPromptTemplate } from "./templateEngine";

export const HOTEL_PROMPT_TEMPLATE_VERSION = "hotel-agent-prompt.v1";

export const buildHotelAgentPrompt = (context: AiTravelContext): string =>
  renderPromptTemplate({
    task: "Recommend hotels",
    context: pickPromptContext(context, [
      "destination",
      "budgetTier",
      "currency",
      "interests",
      "travelers",
      "accessibility"
    ]),
    rules: [
      "3 categories: budget, mid, luxury",
      "2-3 hotels per category",
      "reason under 18 words",
      `nightly cost in ${context.currency ?? "USD"}`,
      "JSON only"
    ],
    output:
      '{"budgetHotels":[{"name":"","rating":0,"reason":"","cost":0}],"midHotels":[{"name":"","rating":0,"reason":"","cost":0}],"luxuryHotels":[{"name":"","rating":0,"reason":"","cost":0}]}'
  });
