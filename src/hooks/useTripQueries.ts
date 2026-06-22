"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  aiApi,
  tripApi,
  type CreateTripPayload,
  type GeneratePackingListPayload,
  type GenerateTripPlanPayload,
  type ListTripsQuery,
  type RegenerateDayPayload,
  type Trip,
  type TripListResult,
  type UpdateTripPayload
} from "@/services/api";
import { useNotificationStore, useTripStore } from "@/store";

export const tripKeys = {
  all: ["trips"] as const,
  lists: () => [...tripKeys.all, "list"] as const,
  list: (query: ListTripsQuery) => [...tripKeys.lists(), query] as const,
  details: () => [...tripKeys.all, "detail"] as const,
  detail: (tripId: string) => [...tripKeys.details(), tripId] as const
};

export function useTripsQuery(query: ListTripsQuery = {}) {
  const setTrips = useTripStore((state) => state.setTrips);

  return useQuery({
    queryKey: tripKeys.list(query),
    queryFn: async () => {
      const result = await tripApi.listTrips(query);
      setTrips(result.trips);
      return result;
    }
  });
}

export function useTripQuery(tripId: string) {
  const setCurrentTrip = useTripStore((state) => state.setCurrentTrip);

  return useQuery({
    queryKey: tripKeys.detail(tripId),
    queryFn: async () => {
      const trip = await tripApi.getTrip(tripId);
      setCurrentTrip(trip);
      return trip;
    },
    enabled: Boolean(tripId)
  });
}

export function useCreateTripMutation() {
  const queryClient = useQueryClient();
  const setCurrentTrip = useTripStore((state) => state.setCurrentTrip);
  const addNotification = useNotificationStore((state) => state.addNotification);

  return useMutation({
    mutationFn: (payload: CreateTripPayload) => tripApi.createTrip(payload),
    onSuccess: (trip) => {
      setCurrentTrip(trip);
      queryClient.invalidateQueries({ queryKey: tripKeys.lists() });
      addNotification({
        type: "success",
        title: "Trip saved",
        description: `${trip.destination} is ready in your dashboard.`
      });
    }
  });
}

export function useUpdateTripMutation(tripId: string) {
  const queryClient = useQueryClient();
  const addNotification = useNotificationStore((state) => state.addNotification);

  return useMutation({
    mutationFn: (payload: UpdateTripPayload) => tripApi.updateTrip(tripId, payload),
    onMutate: async (payload) => {
      await queryClient.cancelQueries({ queryKey: tripKeys.detail(tripId) });
      const previousTrip = queryClient.getQueryData<Trip>(tripKeys.detail(tripId));

      queryClient.setQueryData<Trip>(tripKeys.detail(tripId), (current) =>
        current ? { ...current, ...payload } : current
      );

      return { previousTrip };
    },
    onError: (_error, _payload, context) => {
      if (context?.previousTrip) {
        queryClient.setQueryData(tripKeys.detail(tripId), context.previousTrip);
      }
    },
    onSuccess: (trip) => {
      queryClient.setQueryData(tripKeys.detail(tripId), trip);
      queryClient.invalidateQueries({ queryKey: tripKeys.lists() });
      addNotification({
        type: "success",
        title: "Trip updated",
        description: "Your itinerary changes were saved."
      });
    }
  });
}

export function useDeleteTripMutation() {
  const queryClient = useQueryClient();
  const addNotification = useNotificationStore((state) => state.addNotification);

  return useMutation({
    mutationFn: (tripId: string) => tripApi.deleteTrip(tripId),
    onMutate: async (tripId) => {
      await queryClient.cancelQueries({ queryKey: tripKeys.lists() });
      const previousLists = queryClient.getQueriesData<TripListResult>({
        queryKey: tripKeys.lists()
      });

      previousLists.forEach(([queryKey, result]) => {
        if (!result) {
          return;
        }

        queryClient.setQueryData<TripListResult>(queryKey, {
          ...result,
          trips: result.trips.filter((trip) => trip._id !== tripId && trip.id !== tripId)
        });
      });

      return { previousLists };
    },
    onError: (_error, _tripId, context) => {
      context?.previousLists.forEach(([queryKey, result]) => {
        queryClient.setQueryData(queryKey, result);
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: tripKeys.lists() });
      addNotification({
        type: "success",
        title: "Trip deleted",
        description: "The trip was removed from your workspace."
      });
    }
  });
}

export function useGenerateTripPlanMutation() {
  const setGenerating = useTripStore((state) => state.setGenerating);

  return useMutation({
    mutationFn: (payload: GenerateTripPlanPayload) => aiApi.generateTripPlan(payload),
    onMutate: () => setGenerating(true),
    onSettled: () => setGenerating(false)
  });
}

export function useRegenerateDayMutation() {
  const replaceItineraryDay = useTripStore((state) => state.replaceItineraryDay);

  return useMutation({
    mutationFn: (payload: RegenerateDayPayload) => aiApi.regenerateDay(payload),
    onSuccess: (result) => {
      replaceItineraryDay(result.day);
    }
  });
}

export function useGeneratePackingListMutation() {
  return useMutation({
    mutationFn: (payload: GeneratePackingListPayload) =>
      aiApi.generatePackingList(payload)
  });
}
