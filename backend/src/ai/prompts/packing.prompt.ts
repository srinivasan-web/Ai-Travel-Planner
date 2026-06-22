import type { AiTravelContext } from "../context/travelContextBuilder";
import { pickPromptContext, renderPromptTemplate } from "./templateEngine";

export const PACKING_PROMPT_TEMPLATE_VERSION = "packing-agent-prompt.v1";

export const buildPackingAgentPrompt = (context: AiTravelContext): string =>
  renderPromptTemplate({
    task: "Create packing checklist",
    context: pickPromptContext(context, [
      "destination",
      "weather",
      "activities",
      "season",
      "month",
      "interests",
      "travelers",
      "dietary",
      "accessibility"
    ]),
    rules: [
      "5 categories only",
      "concise item names",
      "avoid duplicates",
      "include destination/weather/activity essentials",
      "JSON only"
    ],
    output:
      '{"documents":[],"clothing":[],"gear":[],"electronics":[],"medical":[]}'
  });
