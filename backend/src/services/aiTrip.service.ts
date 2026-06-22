import type {
  DayRegenerationResult,
  GeneratePackingListInput,
  GenerateTripPlanInput,
  PackingListGenerationResult,
  RegenerateDayInput,
  TripPlanGenerationResult
} from "../types/aiTrip.types";
import { geminiService, type GeminiService } from "./geminiService";

export class AiTripService {
  constructor(private readonly ai: GeminiService = geminiService) {}

  async generateTripPlan(
    input: GenerateTripPlanInput
  ): Promise<TripPlanGenerationResult> {
    return this.ai.generateTrip(input);
  }

  async regenerateDay(input: RegenerateDayInput): Promise<DayRegenerationResult> {
    return this.ai.regenerateDay(input);
  }

  async generatePackingList(
    input: GeneratePackingListInput
  ): Promise<PackingListGenerationResult> {
    return this.ai.generatePackingList(input);
  }
}

export const aiTripService = new AiTripService();
