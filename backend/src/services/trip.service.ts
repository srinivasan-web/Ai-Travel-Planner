import type { TripDocument } from "../models/Trip";
import { tripRepository, type TripRepository } from "../repositories/trip.repository";
import type {
  CreateTripInput,
  ListTripsQuery,
  TripListResult,
  UpdateTripInput
} from "../types/trip.types";
import { AppError } from "../utils/AppError";

export class TripService {
  constructor(private readonly trips: TripRepository = tripRepository) {}

  async createTrip(userId: string, input: CreateTripInput): Promise<TripDocument> {
    return this.trips.createForUser(userId, input);
  }

  async listTrips(
    userId: string,
    query: ListTripsQuery
  ): Promise<TripListResult<TripDocument>> {
    const { trips, total } = await this.trips.findManyForUser(userId, query);
    const totalPages = Math.ceil(total / query.limit);

    return {
      trips,
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages,
        hasNextPage: query.page < totalPages,
        hasPreviousPage: query.page > 1
      }
    };
  }

  async getTripById(userId: string, tripId: string): Promise<TripDocument> {
    const trip = await this.trips.findByIdForUser(tripId, userId);

    if (!trip) {
      throw new AppError("Trip not found", 404);
    }

    return trip;
  }

  async updateTrip(
    userId: string,
    tripId: string,
    input: UpdateTripInput
  ): Promise<TripDocument> {
    const trip = await this.trips.updateForUser(tripId, userId, input);

    if (!trip) {
      throw new AppError("Trip not found", 404);
    }

    return trip;
  }

  async deleteTrip(userId: string, tripId: string): Promise<void> {
    const deleted = await this.trips.deleteForUser(tripId, userId);

    if (!deleted) {
      throw new AppError("Trip not found", 404);
    }
  }
}

export const tripService = new TripService();
