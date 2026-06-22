import type { Request, Response } from "express";
import { aiTripService, type AiTripService } from "../services/aiTrip.service";
import type {
  GeneratePackingListInput,
  GenerateTripPlanInput,
  RegenerateDayInput
} from "../types/aiTrip.types";
import { asyncHandler } from "../utils/asyncHandler";
import { sendSuccess } from "../utils/sendResponse";

export class AiTripController {
  constructor(private readonly service: AiTripService = aiTripService) {}

  generate = asyncHandler(async (req: Request, res: Response) => {
    const result = await this.service.generateTripPlan(
      req.body as GenerateTripPlanInput
    );

    return sendSuccess(res, 200, result, "Trip plan generated successfully");
  });

  regenerateDay = asyncHandler(async (req: Request, res: Response) => {
    const result = await this.service.regenerateDay(
      req.body as RegenerateDayInput
    );

    return sendSuccess(res, 200, result, "Trip day regenerated successfully");
  });

  generatePackingList = asyncHandler(async (req: Request, res: Response) => {
    const result = await this.service.generatePackingList(
      req.body as GeneratePackingListInput
    );

    return sendSuccess(res, 200, result, "Packing list generated successfully");
  });
}

export const aiTripController = new AiTripController();
