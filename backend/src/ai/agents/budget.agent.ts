import type { AiTravelContext } from "../context/travelContextBuilder";
import { buildBudgetAgentPrompt } from "../prompts";
import {
  budgetJsonSchema,
  budgetSchema,
  type BudgetAgentOutput
} from "../schemas";
import type { AiAgent } from "./types";

export const budgetAgent: AiAgent<AiTravelContext, BudgetAgentOutput> = {
  id: "budget",
  name: "Budget Agent",
  tokenBudget: 300,
  maxOutputTokens: 768,
  jsonSchema: budgetJsonSchema,
  buildPrompt: buildBudgetAgentPrompt,
  validate: (payload) => budgetSchema.parse(payload)
};
