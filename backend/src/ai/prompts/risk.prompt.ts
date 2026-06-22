import type { AiTravelContext } from "../context/travelContextBuilder";
import { pickPromptContext, renderPromptTemplate } from "./templateEngine";

export const RISK_PROMPT_TEMPLATE_VERSION = "risk-agent-prompt.v1";

export const buildRiskAgentPrompt = (context: AiTravelContext): string =>
  renderPromptTemplate({
    task: "Analyze travel risks",
    context: pickPromptContext(context, [
      "destination",
      "month",
      "season",
      "budgetTier",
      "weather",
      "activities",
      "travelers"
    ]),
    rules: [
      "level low medium or high",
      "score 0 safe to 100 risky",
      "reason under 20 words",
      "recommendations actionable",
      "JSON only"
    ],
    output:
      '{"weatherRisk":{"level":"low","score":0,"reason":""},"crowdRisk":{"level":"low","score":0,"reason":""},"budgetRisk":{"level":"low","score":0,"reason":""},"safetyRisk":{"level":"low","score":0,"reason":""},"overallScore":0,"recommendations":[]}'
  });
