import type { Request, Response } from "express";
import { getAuthenticatedUser } from "../middleware/auth.middleware";
import { tripService, type TripService } from "../services/trip.service";
import type {
  CreateTripInput,
  ListTripsQuery,
  UpdateTripInput
} from "../types/trip.types";
import { asyncHandler } from "../utils/asyncHandler";
import { sendSuccess } from "../utils/sendResponse";

export class TripController {
  constructor(private readonly service: TripService = tripService) {}

  create = asyncHandler(async (req: Request, res: Response) => {
    const user = getAuthenticatedUser(req);
    const trip = await this.service.createTrip(user.id, req.body as CreateTripInput);

    return sendSuccess(res, 201, trip, "Trip created successfully");
  });

  list = asyncHandler(async (req: Request, res: Response) => {
    const user = getAuthenticatedUser(req);
    const result = await this.service.listTrips(
      user.id,
      req.query as unknown as ListTripsQuery
    );

    return sendSuccess(res, 200, result, "Trips retrieved successfully");
  });

  getById = asyncHandler(async (req: Request, res: Response) => {
    const user = getAuthenticatedUser(req);
    const trip = await this.service.getTripById(user.id, req.params.id as string);

    return sendSuccess(res, 200, trip, "Trip retrieved successfully");
  });

  update = asyncHandler(async (req: Request, res: Response) => {
    const user = getAuthenticatedUser(req);
    const trip = await this.service.updateTrip(
      user.id,
      req.params.id as string,
      req.body as UpdateTripInput
    );

    return sendSuccess(res, 200, trip, "Trip updated successfully");
  });

  delete = asyncHandler(async (req: Request, res: Response) => {
    const user = getAuthenticatedUser(req);

    const tripId = req.params.id as string;

    await this.service.deleteTrip(user.id, tripId);

    return sendSuccess(
      res,
      200,
      { id: tripId },
      "Trip deleted successfully"
    );
  });
}

export const tripController = new TripController();
