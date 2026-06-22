import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import type {
  BudgetTier,
  Trip,
  TripItineraryDay,
  TripPace
} from "@/services/api";

export interface TripDraft {
  destination: string;
  durationDays: number;
  budgetTier: BudgetTier;
  travelMonth: string;
  travelStyle: TripPace;
  interests: string[];
}

interface TripState {
  currentTrip: Trip | null;
  trips: Trip[];
  draft: TripDraft;
  isGenerating: boolean;
  isSaving: boolean;
  setTrips: (trips: Trip[]) => void;
  setCurrentTrip: (trip: Trip | null) => void;
  setDraft: (draft: Partial<TripDraft>) => void;
  resetDraft: () => void;
  setGenerating: (isGenerating: boolean) => void;
  setSaving: (isSaving: boolean) => void;
  replaceItineraryDay: (day: TripItineraryDay) => void;
}

const initialDraft: TripDraft = {
  destination: "",
  durationDays: 5,
  budgetTier: "standard",
  travelMonth: "",
  travelStyle: "balanced",
  interests: []
};

export const useTripStore = create<TripState>()(
  persist(
    (set) => ({
      currentTrip: null,
      trips: [],
      draft: initialDraft,
      isGenerating: false,
      isSaving: false,
      setTrips: (trips) => set({ trips }),
      setCurrentTrip: (trip) => set({ currentTrip: trip }),
      setDraft: (draft) =>
        set((state) => ({
          draft: {
            ...state.draft,
            ...draft
          }
        })),
      resetDraft: () => set({ draft: initialDraft }),
      setGenerating: (isGenerating) => set({ isGenerating }),
      setSaving: (isSaving) => set({ isSaving }),
      replaceItineraryDay: (day) =>
        set((state) => ({
          currentTrip: state.currentTrip
            ? {
                ...state.currentTrip,
                itinerary: state.currentTrip.itinerary
                  .map((entry) => (entry.day === day.day ? day : entry))
                  .sort((a, b) => a.day - b.day)
              }
            : null
        }))
    }),
    {
      name: "trao.trip.store",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        currentTrip: state.currentTrip,
        draft: state.draft
      })
    }
  )
);
