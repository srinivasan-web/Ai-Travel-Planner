export type BudgetTierLabel = "Budget" | "Mid Range" | "Luxury";
export type TravelStyleLabel =
  | "Relaxed"
  | "Balanced"
  | "Adventure"
  | "Culture"
  | "Family"
  | "Remote Work";
export type TimeOfDayLabel = "Morning" | "Afternoon" | "Evening";
export type RiskTone = "low" | "medium" | "high";

export interface TripActivity {
  id: string;
  timeOfDay: TimeOfDayLabel;
  title: string;
  description: string;
  location: string;
  cost: number;
  duration: string;
  notes: string;
  category: string;
}

export interface ItineraryDay {
  id: string;
  day: number;
  title: string;
  summary: string;
  activities: TripActivity[];
}

export interface SavedTrip {
  id: string;
  destination: string;
  region: string;
  image: string;
  dates: string;
  days: number;
  budget: number;
  status: "AI ready" | "Draft" | "Risk review" | "Shared";
  score: number;
  interests: string[];
}

export interface BudgetCategory {
  id: string;
  label: string;
  actual: number;
  planned: number;
  color: string;
}

export interface HotelRecommendation {
  id: string;
  name: string;
  image: string;
  area: string;
  rating: number;
  nightlyRate: number;
  category: BudgetTierLabel;
  reason: string;
  tags: string[];
}

export interface PackingItem {
  id: string;
  label: string;
  done: boolean;
  essential: boolean;
}

export interface PackingGroup {
  id: string;
  title: string;
  description: string;
  items: PackingItem[];
}

export interface RiskSignal {
  id: string;
  label: string;
  score: number;
  tone: RiskTone;
  recommendation: string;
}

export interface ExpenseItem {
  id: string;
  day: string;
  category: "Flights" | "Hotels" | "Food" | "Activities" | "Transport" | "Shopping";
  merchant: string;
  amount: number;
  note: string;
}
