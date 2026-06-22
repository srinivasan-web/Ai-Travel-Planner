import type { AiTravelContext } from "../context/travelContextBuilder";
import { pickPromptContext, renderPromptTemplate } from "./templateEngine";

export const TRAVEL_PROMPT_TEMPLATE_VERSION = "travel-agent-prompt.v1";

export const buildTravelAgentPrompt = (context: AiTravelContext): string =>
  renderPromptTemplate({
    task: "Create day-by-day itinerary",
    context: pickPromptContext(context, [
      "destination",
      "days",
      "budgetTier",
      "interests",
      "currency",
      "pace",
      "month",
      "season",
      "activities",
      "travelers"
    ]),
    rules: [
      `exactly ${context.days} days`,
      "morning afternoon evening each 1-2 practical activities",
      "short local names, realistic flow, no booking claims",
      `costs in ${context.currency ?? "USD"}`,
      "return JSON only, no extra keys"
    ],
    output:
      '{"itinerary":[{"day":1,"title":"","summary":"","morning":[{"title":"","description":"","location":"","estimatedCost":0}],"afternoon":[{"title":"","description":"","location":"","estimatedCost":0}],"evening":[{"title":"","description":"","location":"","estimatedCost":0}],"estimatedCost":0}]}'
  });
