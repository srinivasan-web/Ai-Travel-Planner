import { ZodError } from "zod";
import type { AiAgent } from "../agents";
import { AppError } from "../../utils/AppError";

const REPAIR_PAYLOAD_LIMIT = 2200;
const REPAIR_ERROR_LIMIT = 1000;
const REPAIR_PROMPT_LIMIT = 900;

const getErrorMessage = (error: unknown): string =>
  error instanceof Error ? error.message : "Unknown error";

const truncate = (value: unknown, maxLength: number): string => {
  const serialized =
    typeof value === "string" ? value : JSON.stringify(value, null, 2);

  return serialized.length > maxLength
    ? `${serialized.slice(0, maxLength)}...`
    : serialized;
};

export const toValidationDetails = (error: unknown): unknown => {
  if (error instanceof ZodError) {
    return error.flatten();
  }

  if (error instanceof AppError) {
    return error.details ?? { message: error.message };
  }

  return { message: getErrorMessage(error) };
};

export const validateAgentResponse = <TContext, TOutput>(
  agent: AiAgent<TContext, TOutput>,
  payload: unknown
): TOutput => {
  try {
    return agent.validate(payload);
  } catch (error) {
    throw new AppError(`${agent.name} returned invalid structured output`, 502, true, {
      agentId: agent.id,
      validation: toValidationDetails(error)
    });
  }
};

export const buildRepairPrompt = (
  originalPrompt: string,
  invalidPayload: unknown,
  validationDetails: unknown
): string =>
  [
    "Repair JSON to match the schema exactly.",
    "Return JSON only. No Markdown. No extra keys.",
    `Task:${truncate(originalPrompt, REPAIR_PROMPT_LIMIT)}`,
    `BadJSON:${truncate(invalidPayload, REPAIR_PAYLOAD_LIMIT)}`,
    `Errors:${truncate(validationDetails, REPAIR_ERROR_LIMIT)}`
  ].join("\n");
