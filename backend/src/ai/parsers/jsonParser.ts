import { AppError } from "../../utils/AppError";

const getErrorMessage = (error: unknown): string =>
  error instanceof Error ? error.message : "Unknown error";

export const parseAiJson = (text: string): unknown => {
  const trimmed = text.trim();
  const fencedJson = trimmed.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  const candidate = fencedJson?.[1]?.trim() ?? trimmed;
  const objectStart = candidate.indexOf("{");
  const objectEnd = candidate.lastIndexOf("}");

  if (objectStart === -1 || objectEnd === -1 || objectEnd <= objectStart) {
    throw new AppError("AI returned a response without a JSON object", 502);
  }

  try {
    return JSON.parse(candidate.slice(objectStart, objectEnd + 1));
  } catch (error) {
    throw new AppError("AI returned invalid JSON", 502, true, {
      message: getErrorMessage(error)
    });
  }
};
