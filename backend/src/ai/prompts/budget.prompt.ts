import type { AiTravelContext } from "../context/travelContextBuilder";
import { pickPromptContext, renderPromptTemplate } from "./templateEngine";

export const BUDGET_PROMPT_TEMPLATE_VERSION = "budget-agent-prompt.v1";

export const buildBudgetAgentPrompt = (context: AiTravelContext): string =>
  renderPromptTemplate({
    task: "Estimate trip budget",
    context: pickPromptContext(context, [
      "destination",
      "days",
      "budgetTier",
      "currency",
      "travelers",
      "origin",
      "month"
    ]),
    rules: [
      "numbers only for costs",
      "match budget tier and trip length",
      `currency ${context.currency ?? "USD"}`,
      "return JSON only"
    ],
    output:
      '{"currency":"","flights":0,"hotels":0,"food":0,"transport":0,"activities":0,"total":0}'
  });
