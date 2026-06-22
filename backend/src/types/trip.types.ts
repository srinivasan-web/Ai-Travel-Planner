import type { z } from "zod";
import type {
  createTripBodySchema,
  listTripsQuerySchema,
  updateTripBodySchema
} from "../validators/trip.validator";

export type CreateTripInput = z.infer<typeof createTripBodySchema>;

export type UpdateTripInput = z.infer<typeof updateTripBodySchema>;

export type ListTripsQuery = z.infer<typeof listTripsQuerySchema>;

export interface TripListPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface TripListResult<TTrip> {
  trips: TTrip[];
  pagination: TripListPagination;
}
