import { apiClient, type QueryParams } from "./apiClient";

export const budgetTiers = ["budget", "standard", "premium", "luxury"] as const;
export type BudgetTier = (typeof budgetTiers)[number];

export type TripTimeOfDay = "morning" | "afternoon" | "evening" | "night";

export interface TripActivity {
  timeOfDay?: TripTimeOfDay;
  title: string;
  description?: string;
  location?: string;
  estimatedCost?: number;
}

export interface TripItineraryDay {
  day: number;
  title: string;
  summary?: string;
  activities: TripActivity[];
}

export interface TripBudgetBreakdown {
  hotels?: number;
  food?: number;
  transport?: number;
  activities?: number;
  miscellaneous?: number;
}

export interface TripEstimatedBudget {
  currency: string;
  total: number;
  breakdown?: TripBudgetBreakdown;
}

export interface TripHotel {
  name: string;
  area?: string;
  nightlyRate?: number;
  rating?: number;
  bookingUrl?: string;
  notes?: string;
}

export interface CreateTripPayload {
  destination: string;
  durationDays: number;
  budgetTier: BudgetTier;
  interests: string[];
  itinerary?: TripItineraryDay[];
  estimatedBudget: TripEstimatedBudget;
  hotels?: TripHotel[];
  packingList?: string[];
}

export type UpdateTripPayload = Partial<CreateTripPayload>;

export interface Trip extends Required<CreateTripPayload> {
  _id: string;
  id?: string;
  userId?: string;
  createdAt: string;
  updatedAt: string;
}

export type TripSortField =
  | "createdAt"
  | "-createdAt"
  | "destination"
  | "-destination"
  | "durationDays"
  | "-durationDays"
  | "budgetTier"
  | "-budgetTier";

export interface ListTripsQuery extends QueryParams {
  page?: number;
  limit?: number;
  sort?: TripSortField;
  destination?: string;
  budgetTier?: BudgetTier;
  search?: string;
}

export interface TripListPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface TripListResult {
  trips: Trip[];
  pagination: TripListPagination;
}

export interface DeleteTripResult {
  id: string;
}

const tripPath = (tripId: string) => `/trips/${encodeURIComponent(tripId)}`;

export const tripApi = {
  createTrip(payload: CreateTripPayload) {
    return apiClient.post<Trip, CreateTripPayload>("/trips", payload, {
      retry: false
    });
  },

  listTrips(query: ListTripsQuery = {}) {
    return apiClient.get<TripListResult>("/trips", {
      query
    });
  },

  getTrip(tripId: string) {
    return apiClient.get<Trip>(tripPath(tripId));
  },

  updateTrip(tripId: string, payload: UpdateTripPayload) {
    return apiClient.put<Trip, UpdateTripPayload>(tripPath(tripId), payload, {
      retry: false
    });
  },

  deleteTrip(tripId: string) {
    return apiClient.delete<DeleteTripResult>(tripPath(tripId), {
      retry: false
    });
  }
};
