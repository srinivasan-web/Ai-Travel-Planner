import type { Request, Response } from "express";
import { HealthService } from "../services/health.service";
import { asyncHandler } from "../utils/asyncHandler";
import { sendSuccess } from "../utils/sendResponse";

export class HealthController {
  constructor(private readonly healthService = new HealthService()) {}

  check = asyncHandler(async (_req: Request, res: Response) => {
    const health = await this.healthService.getStatus();

    return sendSuccess(res, 200, health, "Service is healthy");
  });
}

export const healthController = new HealthController();

