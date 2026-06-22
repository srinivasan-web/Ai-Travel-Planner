import {
  budgetAgent,
  hotelAgent,
  packingAgent,
  riskAgent,
  travelAgent,
  type AgentId,
  type AiAgent,
  type AiProvider
} from "../agents";
import {
  travelContextBuilder,
  type AiTravelContext,
  type BuiltTravelContext,
  type TravelContextBuildOptions,
  type TravelContextInput
} from "../context/travelContextBuilder";
import { AiRequestMemory } from "../memory";
import type {
  BudgetAgentOutput,
  HotelAgentOutput,
  HotelRecommendationOutput,
  PackingAgentOutput,
  RiskAgentOutput,
  TripAgentOutput,
  TravelActivityOutput
} from "../schemas";
import {
  buildRepairPrompt,
  toValidationDetails,
  validateAgentResponse
} from "../validators";
import type {
  GeneratedTripDraft,
  GeneratePackingListInput,
  GenerateTripPlanInput
} from "../../types/aiTrip.types";
import type { TripActivity, TripHotel, TripItineraryDay } from "../../models/Trip";
import { AppError } from "../../utils/AppError";
import { createTripBodySchema } from "../../validators/trip.validator";

export const AI_ORCHESTRATOR_VERSION = "ai-orchestrator.v1";

export type AiWorkflow =
  | "createTrip"
  | "travel"
  | "budget"
  | "hotel"
  | "packing"
  | "risk";

export const workflowRoutes: Record<AiWorkflow, readonly AgentId[]> = {
  createTrip: ["travel", "budget", "hotel"],
  travel: ["travel"],
  budget: ["budget"],
  hotel: ["hotel"],
  packing: ["packing"],
  risk: ["risk"]
};

export interface AiOrchestratorMetadata {
  workflow: AiWorkflow;
  contextVersion: string;
  promptVersion: string;
  contextFingerprint: string;
  compressionReductionPercent: number;
  agents: AgentId[];
  promptBytes: number;
  outputBytes: number;
}

export interface OrchestratedTripResult {
  trip: GeneratedTripDraft;
  travel: TripAgentOutput;
  budget: BudgetAgentOutput;
  hotels: HotelAgentOutput;
  metadata: AiOrchestratorMetadata;
}

export interface OrchestratedPackingResult {
  packing: PackingAgentOutput;
  packingList: string[];
  metadata: AiOrchestratorMetadata;
}

export interface OrchestratedRiskResult {
  risk: RiskAgentOutput;
  metadata: AiOrchestratorMetadata;
}

const sum = (values: number[]): number =>
  values.reduce((total, value) => total + value, 0);

const dedupe = (values: string[]): string[] => {
  const seen = new Set<string>();
  const deduped: string[] = [];

  values.forEach((value) => {
    const key = value.trim().toLowerCase();

    if (!key || seen.has(key)) {
      return;
    }

    seen.add(key);
    deduped.push(value.trim());
  });

  return deduped;
};

const toTripActivities = (
  items: TravelActivityOutput[],
  timeOfDay: TripActivity["timeOfDay"]
): TripActivity[] =>
  items.map((activity) => ({
    timeOfDay,
    title: activity.title,
    description: activity.description,
    location: activity.location,
    estimatedCost: activity.estimatedCost
  }));

const flattenItinerary = (travel: TripAgentOutput): TripItineraryDay[] =>
  travel.itinerary.map((day) => ({
    day: day.day,
    title: day.title,
    summary: day.summary,
    activities: [
      ...toTripActivities(day.morning, "morning"),
      ...toTripActivities(day.afternoon, "afternoon"),
      ...toTripActivities(day.evening, "evening")
    ]
  }));

const getOrderedHotels = (
  context: AiTravelContext,
  hotels: HotelAgentOutput
): HotelRecommendationOutput[] => {
  if (context.budgetTier === "budget") {
    return [...hotels.budgetHotels, ...hotels.midHotels, ...hotels.luxuryHotels];
  }

  if (context.budgetTier === "luxury" || context.budgetTier === "premium") {
    return [...hotels.luxuryHotels, ...hotels.midHotels, ...hotels.budgetHotels];
  }

  return [...hotels.midHotels, ...hotels.budgetHotels, ...hotels.luxuryHotels];
};

const flattenHotels = (
  context: AiTravelContext,
  hotels: HotelAgentOutput
): TripHotel[] =>
  getOrderedHotels(context, hotels)
    .slice(0, 9)
    .map((hotel) => ({
      name: hotel.name,
      area: context.destination,
      nightlyRate: hotel.cost,
      rating: hotel.rating,
      notes: hotel.reason
    }));

const flattenPackingList = (packing: PackingAgentOutput): string[] =>
  dedupe([
    ...packing.documents,
    ...packing.clothing,
    ...packing.gear,
    ...packing.electronics,
    ...packing.medical
  ]);

const assertCompleteItinerary = (
  trip: GeneratedTripDraft,
  expectedDays: number
): void => {
  if (trip.itinerary.length !== expectedDays) {
    throw new AppError("Travel Agent returned an incomplete itinerary", 502, true, {
      expectedDays,
      actualDays: trip.itinerary.length
    });
  }

  const days = new Set(trip.itinerary.map((entry) => entry.day));

  for (let day = 1; day <= expectedDays; day += 1) {
    if (!days.has(day)) {
      throw new AppError("Travel Agent returned an itinerary with missing days", 502, true, {
        missingDay: day
      });
    }
  }
};

export class AiOrchestrator {
  constructor(
    private readonly provider: AiProvider,
    private readonly contextBuilder = travelContextBuilder
  ) {}

  getRoute(workflow: AiWorkflow): readonly AgentId[] {
    return workflowRoutes[workflow];
  }

  async createTrip(input: GenerateTripPlanInput): Promise<OrchestratedTripResult> {
    const { built, memory } = this.createMemory(input);
    const route = this.getRoute("createTrip");
    const [travel, budget, hotels] = await Promise.all([
      this.runAgent(travelAgent, memory),
      this.runAgent(budgetAgent, memory),
      this.runAgent(hotelAgent, memory)
    ]);
    const trip = this.toTripDraft(memory.context, travel, budget, hotels);

    assertCompleteItinerary(trip, memory.context.days);

    return {
      trip,
      travel,
      budget,
      hotels,
      metadata: this.createMetadata("createTrip", route, built, memory)
    };
  }

  async generatePackingList(
    input: GeneratePackingListInput
  ): Promise<OrchestratedPackingResult> {
    const { built, memory } = this.createMemory(input);
    const route = this.getRoute("packing");
    const packing = await this.runAgent(packingAgent, memory);

    return {
      packing,
      packingList: flattenPackingList(packing),
      metadata: this.createMetadata("packing", route, built, memory)
    };
  }

  async analyzeRisk(input: TravelContextInput): Promise<OrchestratedRiskResult> {
    const { built, memory } = this.createMemory(input, {
      requireDays: false,
      requireInterests: false,
      defaultDays: 1,
      defaultInterests: ["general"]
    });
    const route = this.getRoute("risk");
    const risk = await this.runAgent(riskAgent, memory);

    return {
      risk,
      metadata: this.createMetadata("risk", route, built, memory)
    };
  }

  private createMemory(
    input: TravelContextInput,
    options?: TravelContextBuildOptions
  ): {
    built: BuiltTravelContext;
    memory: AiRequestMemory;
  } {
    const built = this.contextBuilder.build(input, options);

    return {
      built,
      memory: new AiRequestMemory(built.context, built.fingerprint)
    };
  }

  private async runAgent<TOutput>(
    agent: AiAgent<AiTravelContext, TOutput>,
    memory: AiRequestMemory
  ): Promise<TOutput> {
    const prompt = agent.buildPrompt(memory.context);
    const payload = await this.provider.generateJson({
      agentId: agent.id,
      prompt,
      schema: agent.jsonSchema,
      maxOutputTokens: agent.maxOutputTokens
    });

    try {
      const output = validateAgentResponse(agent, payload);

      memory.remember(agent.id, output, prompt);

      return output;
    } catch (error) {
      const validationDetails = toValidationDetails(error);
      const repairPrompt = buildRepairPrompt(prompt, payload, validationDetails);
      const repairedPayload = await this.provider.generateJson({
        agentId: agent.id,
        prompt: repairPrompt,
        schema: agent.jsonSchema,
        maxOutputTokens: agent.maxOutputTokens
      });

      try {
        const output = validateAgentResponse(agent, repairedPayload);

        memory.remember(agent.id, output, repairPrompt);

        return output;
      } catch (repairError) {
        throw new AppError(`${agent.name} failed response validation`, 502, true, {
          agentId: agent.id,
          firstValidation: validationDetails,
          repairValidation: toValidationDetails(repairError)
        });
      }
    }
  }

  private toTripDraft(
    context: AiTravelContext,
    travel: TripAgentOutput,
    budget: BudgetAgentOutput,
    hotels: HotelAgentOutput
  ): GeneratedTripDraft {
    const total =
      budget.total ||
      sum([budget.flights, budget.hotels, budget.food, budget.transport, budget.activities]);
    const trip = createTripBodySchema.parse({
      destination: context.destination,
      durationDays: context.days,
      budgetTier: context.budgetTier,
      interests: context.interests,
      itinerary: flattenItinerary(travel),
      estimatedBudget: {
        currency: budget.currency || context.currency || "USD",
        total,
        breakdown: {
          hotels: budget.hotels,
          food: budget.food,
          transport: budget.transport,
          activities: budget.activities,
          miscellaneous: budget.flights
        }
      },
      hotels: flattenHotels(context, hotels),
      packingList: []
    });

    return trip;
  }

  private createMetadata(
    workflow: AiWorkflow,
    route: readonly AgentId[],
    built: BuiltTravelContext,
    memory: AiRequestMemory
  ): AiOrchestratorMetadata {
    const records = memory.records();

    return {
      workflow,
      contextVersion: built.version,
      promptVersion: AI_ORCHESTRATOR_VERSION,
      contextFingerprint: built.fingerprint,
      compressionReductionPercent: built.compression.reductionPercent,
      agents: [...route],
      promptBytes: sum(records.map((record) => record.promptBytes)),
      outputBytes: sum(records.map((record) => record.outputBytes))
    };
  }
}
