import { z } from "zod";
import type { AiProvider, AiProviderRequest } from "../ai/agents";
import { AiOrchestrator, type AiOrchestratorMetadata } from "../ai/orchestrator";
import { parseAiJson } from "../ai/parsers";
import type { JsonSchema } from "../ai/schemas";
import {
  buildRepairPrompt as buildAiRepairPrompt,
  toValidationDetails as getAiValidationDetails
} from "../ai/validators";
import { tripContextBuilder } from "../ai/tripContextBuilder";
import { config } from "../config";
import {
  buildRegenerateDayPrompt,
  PROMPT_VERSION,
  TRAVEL_SYSTEM_PROMPT
} from "../prompts";
import type { TripItineraryDay } from "../models/Trip";
import type {
  DayRegenerationResult,
  GeneratePackingListInput,
  GenerateTripPlanInput,
  PackingListGenerationResult,
  RegenerateDayInput,
  TripPlanningContext,
  TripPlanGenerationResult
} from "../types/aiTrip.types";
import { AppError } from "../utils/AppError";

interface GeminiContentPart {
  text?: string;
}

interface GeminiCandidate {
  content?: {
    parts?: GeminiContentPart[];
  };
  finishReason?: string;
}

interface GeminiGenerateContentResponse {
  candidates?: GeminiCandidate[];
  promptFeedback?: unknown;
}

interface GeminiErrorResponse {
  error?: {
    code?: number;
    message?: string;
    status?: string;
  };
}

interface GenerateStructuredOptions<TOutput> {
  prompt: string;
  schema: JsonSchema;
  maxOutputTokens: number;
  validate(payload: unknown): TOutput;
}

const GEMINI_API_BASE_URL = "https://generativelanguage.googleapis.com";
const GEMINI_25_FLASH_MODEL = "gemini-2.5-flash";
const REQUEST_TIMEOUT_MS = 45000;
const MAX_RETRY_ATTEMPTS = 3;
const RETRY_BASE_DELAY_MS = 450;

const timeOfDayValues = ["morning", "afternoon", "evening", "night"] as const;

const optionalTrimmedString = (max: number) =>
  z.preprocess(
    (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
    z.string().trim().max(max).optional()
  );

const nonNegativeNumber = (fieldName: string) =>
  z.coerce.number().min(0, `${fieldName} cannot be negative`);

const generatedActivitySchema = z
  .object({
    timeOfDay: z.enum(timeOfDayValues).optional(),
    title: z.string().trim().min(2).max(120),
    description: optionalTrimmedString(1000),
    location: optionalTrimmedString(160),
    estimatedCost: nonNegativeNumber("Activity estimated cost").optional()
  })
  .strict();

const generatedDaySchema = z
  .object({
    day: z.coerce.number().int().min(1).max(90),
    title: z.string().trim().min(2).max(140),
    summary: optionalTrimmedString(1000),
    activities: z.array(generatedActivitySchema).min(1).max(20)
  })
  .strict();

const stringSchema = { type: "string" } as const;
const numberSchema = { type: "number" } as const;

const activityJsonSchema: JsonSchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    timeOfDay: { type: "string", enum: timeOfDayValues },
    title: stringSchema,
    description: stringSchema,
    location: stringSchema,
    estimatedCost: numberSchema
  },
  required: ["timeOfDay", "title", "description", "location", "estimatedCost"]
};

const dayJsonSchema: JsonSchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    day: { type: "integer" },
    title: stringSchema,
    summary: stringSchema,
    activities: {
      type: "array",
      minItems: 1,
      maxItems: 6,
      items: activityJsonSchema
    }
  },
  required: ["day", "title", "summary", "activities"]
};

const wait = (milliseconds: number): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, milliseconds);
  });

const getRetryDelay = (attempt: number): number => {
  const exponentialDelay = RETRY_BASE_DELAY_MS * 2 ** (attempt - 1);
  const jitter = Math.floor(Math.random() * 150);

  return exponentialDelay + jitter;
};

const getModelPath = (model: string): string => {
  const modelPath = model.startsWith("models/") ? model : `models/${model}`;

  return modelPath.split("/").map(encodeURIComponent).join("/");
};

const getErrorMessage = (error: unknown): string =>
  error instanceof Error ? error.message : "Unknown error";

export class GeminiService implements AiProvider {
  private readonly orchestrator: AiOrchestrator;

  constructor(private readonly builder = tripContextBuilder) {
    this.orchestrator = new AiOrchestrator(this);
  }

  async generateJson(request: AiProviderRequest): Promise<unknown> {
    return this.requestJson(request.prompt, request.schema, request.maxOutputTokens);
  }

  async generateTrip(
    input: GenerateTripPlanInput
  ): Promise<TripPlanGenerationResult> {
    const result = await this.orchestrator.createTrip(input);

    return {
      trip: result.trip,
      metadata: this.createOrchestratedMetadata(result.metadata)
    };
  }

  async regenerateDay(
    input: RegenerateDayInput
  ): Promise<DayRegenerationResult> {
    const context = this.builder.build(input);
    const day = await this.generateStructured({
      prompt: buildRegenerateDayPrompt(context, input.day, input.dayFocus),
      schema: dayJsonSchema,
      maxOutputTokens: 2048,
      validate: (payload) => this.validateRegeneratedDay(payload, input.day)
    });

    return {
      day,
      metadata: this.createMetadata(context)
    };
  }

  async generatePackingList(
    input: GeneratePackingListInput
  ): Promise<PackingListGenerationResult> {
    const result = await this.orchestrator.generatePackingList(input);

    return {
      packingList: result.packingList,
      metadata: this.createOrchestratedMetadata(result.metadata)
    };
  }

  private async generateStructured<TOutput>(
    options: GenerateStructuredOptions<TOutput>
  ): Promise<TOutput> {
    const payload = await this.requestJson(
      options.prompt,
      options.schema,
      options.maxOutputTokens
    );

    try {
      return options.validate(payload);
    } catch (error) {
      const validationDetails = getAiValidationDetails(error);
      const repairedPayload = await this.requestJson(
        buildAiRepairPrompt(options.prompt, payload, validationDetails),
        options.schema,
        options.maxOutputTokens
      );

      try {
        return options.validate(repairedPayload);
      } catch (repairError) {
        throw new AppError("Gemini returned invalid structured output", 502, true, {
          firstValidation: validationDetails,
          repairValidation: getAiValidationDetails(repairError)
        });
      }
    }
  }

  private async requestJson(
    prompt: string,
    schema: JsonSchema,
    maxOutputTokens: number
  ): Promise<unknown> {
    let lastError: unknown;

    for (let attempt = 1; attempt <= MAX_RETRY_ATTEMPTS; attempt += 1) {
      try {
        return await this.sendGenerateContentRequest(prompt, schema, maxOutputTokens);
      } catch (error) {
        lastError = error;

        if (!this.shouldRetry(error) || attempt === MAX_RETRY_ATTEMPTS) {
          throw error;
        }

        await wait(getRetryDelay(attempt));
      }
    }

    throw lastError;
  }

  private async sendGenerateContentRequest(
    prompt: string,
    schema: JsonSchema,
    maxOutputTokens: number
  ): Promise<unknown> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const response = await fetch(this.getEndpoint(), {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: TRAVEL_SYSTEM_PROMPT }]
          },
          contents: [
            {
              role: "user",
              parts: [{ text: prompt }]
            }
          ],
          generationConfig: {
            responseFormat: {
              text: {
                mimeType: "application/json",
                schema
              }
            },
            temperature: 0.2,
            topP: 0.9,
            maxOutputTokens
          }
        }),
        signal: controller.signal
      });

      if (!response.ok) {
        const errorBody = (await response
          .json()
          .catch(() => null)) as GeminiErrorResponse | null;

        throw new AppError("Gemini request failed", 502, true, {
          status: response.status,
          retryable: this.isRetryableStatus(response.status),
          statusText: response.statusText,
          providerStatus: errorBody?.error?.status,
          providerMessage: errorBody?.error?.message
        });
      }

      const payload =
        (await response.json()) as GeminiGenerateContentResponse;
      const text = payload.candidates?.[0]?.content?.parts
        ?.map((part) => part.text ?? "")
        .join("")
        .trim();

      if (!text) {
        throw new AppError("Gemini returned an empty response", 502, true, {
          finishReason: payload.candidates?.[0]?.finishReason,
          promptFeedback: payload.promptFeedback
        });
      }

      return parseAiJson(text);
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }

      if (error instanceof Error && error.name === "AbortError") {
        throw new AppError("Gemini request timed out", 504, true, {
          retryable: true
        });
      }

      throw new AppError("Gemini request failed", 502, true, {
        message: getErrorMessage(error),
        retryable: true
      });
    } finally {
      clearTimeout(timeout);
    }
  }

  private validateRegeneratedDay(
    payload: unknown,
    expectedDay: number
  ): TripItineraryDay {
    const day = generatedDaySchema.parse(payload);

    if (day.day !== expectedDay) {
      throw new AppError("Gemini returned the wrong itinerary day", 502, true, {
        expectedDay,
        actualDay: day.day
      });
    }

    return day;
  }

  private createMetadata(context: TripPlanningContext) {
    return {
      contextVersion: context.metadata.contextVersion,
      promptVersion: PROMPT_VERSION,
      model: this.getModelName(),
      contextFingerprint: context.metadata.contextFingerprint
    };
  }

  private createOrchestratedMetadata(metadata: AiOrchestratorMetadata) {
    return {
      contextVersion: metadata.contextVersion,
      promptVersion: metadata.promptVersion,
      model: this.getModelName(),
      contextFingerprint: metadata.contextFingerprint
    };
  }

  private getEndpoint(): string {
    return `${GEMINI_API_BASE_URL}/v1beta/${getModelPath(
      this.getModelName()
    )}:generateContent?key=${encodeURIComponent(config.ai.geminiApiKey)}`;
  }

  private getModelName(): string {
    return config.ai.geminiModel || GEMINI_25_FLASH_MODEL;
  }

  private shouldRetry(error: unknown): boolean {
    if (!(error instanceof AppError)) {
      return true;
    }

    const details = error.details as { retryable?: unknown } | undefined;

    return details?.retryable === true;
  }

  private isRetryableStatus(status: number): boolean {
    return status === 408 || status === 409 || status === 429 || status >= 500;
  }
}

export const geminiService = new GeminiService();
