import { Schema, model, type HydratedDocument, type Types } from "mongoose";

export const budgetTiers = ["budget", "standard", "premium", "luxury"] as const;

export type BudgetTier = (typeof budgetTiers)[number];

export interface TripActivity {
  timeOfDay?: "morning" | "afternoon" | "evening" | "night";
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

export interface Trip {
  userId: Types.ObjectId;
  destination: string;
  durationDays: number;
  budgetTier: BudgetTier;
  interests: string[];
  itinerary: TripItineraryDay[];
  estimatedBudget: TripEstimatedBudget;
  hotels: TripHotel[];
  packingList: string[];
  createdAt: Date;
  updatedAt: Date;
}

export type TripDocument = HydratedDocument<Trip>;

const trimmedRequiredString = (fieldName: string, maxlength = 120) => ({
  type: String,
  required: [true, `${fieldName} is required`] as [true, string],
  trim: true,
  minlength: [2, `${fieldName} must be at least 2 characters`] as [number, string],
  maxlength: [maxlength, `${fieldName} cannot exceed ${maxlength} characters`] as [
    number,
    string
  ]
});

const nonNegativeNumber = (fieldName: string) => ({
  type: Number,
  min: [0, `${fieldName} cannot be negative`] as [number, string]
});

const urlValidator = {
  validator(value: string) {
    if (!value) {
      return true;
    }

    try {
      new URL(value);
      return true;
    } catch {
      return false;
    }
  },
  message: "Booking URL must be a valid URL"
};

const activitySchema = new Schema<TripActivity>(
  {
    timeOfDay: {
      type: String,
      enum: {
        values: ["morning", "afternoon", "evening", "night"],
        message: "Activity timeOfDay must be morning, afternoon, evening, or night"
      }
    },
    title: trimmedRequiredString("Activity title", 120),
    description: {
      type: String,
      trim: true,
      maxlength: [1000, "Activity description cannot exceed 1000 characters"]
    },
    location: {
      type: String,
      trim: true,
      maxlength: [160, "Activity location cannot exceed 160 characters"]
    },
    estimatedCost: nonNegativeNumber("Activity estimated cost")
  },
  { _id: false }
);

const itineraryDaySchema = new Schema<TripItineraryDay>(
  {
    day: {
      type: Number,
      required: [true, "Itinerary day is required"],
      min: [1, "Itinerary day must be at least 1"],
      validate: {
        validator: Number.isInteger,
        message: "Itinerary day must be a whole number"
      }
    },
    title: trimmedRequiredString("Itinerary title", 140),
    summary: {
      type: String,
      trim: true,
      maxlength: [1000, "Itinerary summary cannot exceed 1000 characters"]
    },
    activities: {
      type: [activitySchema],
      default: [],
      validate: {
        validator(value: TripActivity[]) {
          return value.length <= 20;
        },
        message: "Each itinerary day cannot exceed 20 activities"
      }
    }
  },
  { _id: false }
);

const budgetBreakdownSchema = new Schema<TripBudgetBreakdown>(
  {
    hotels: nonNegativeNumber("Hotels budget"),
    food: nonNegativeNumber("Food budget"),
    transport: nonNegativeNumber("Transport budget"),
    activities: nonNegativeNumber("Activities budget"),
    miscellaneous: nonNegativeNumber("Miscellaneous budget")
  },
  { _id: false }
);

const estimatedBudgetSchema = new Schema<TripEstimatedBudget>(
  {
    currency: {
      type: String,
      required: [true, "Budget currency is required"],
      trim: true,
      uppercase: true,
      minlength: [3, "Budget currency must be a 3-letter ISO code"],
      maxlength: [3, "Budget currency must be a 3-letter ISO code"]
    },
    total: {
      type: Number,
      required: [true, "Estimated budget total is required"],
      min: [0, "Estimated budget total cannot be negative"]
    },
    breakdown: {
      type: budgetBreakdownSchema,
      default: undefined
    }
  },
  { _id: false }
);

const hotelSchema = new Schema<TripHotel>(
  {
    name: trimmedRequiredString("Hotel name", 160),
    area: {
      type: String,
      trim: true,
      maxlength: [160, "Hotel area cannot exceed 160 characters"]
    },
    nightlyRate: nonNegativeNumber("Hotel nightly rate"),
    rating: {
      type: Number,
      min: [0, "Hotel rating cannot be below 0"],
      max: [5, "Hotel rating cannot exceed 5"]
    },
    bookingUrl: {
      type: String,
      trim: true,
      validate: urlValidator
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [1000, "Hotel notes cannot exceed 1000 characters"]
    }
  },
  { _id: false }
);

const tripSchema = new Schema<Trip>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User ID is required"],
      index: true
    },
    destination: trimmedRequiredString("Destination", 160),
    durationDays: {
      type: Number,
      required: [true, "Duration is required"],
      min: [1, "Duration must be at least 1 day"],
      max: [90, "Duration cannot exceed 90 days"],
      validate: {
        validator: Number.isInteger,
        message: "Duration must be a whole number of days"
      }
    },
    budgetTier: {
      type: String,
      required: [true, "Budget tier is required"],
      enum: {
        values: budgetTiers,
        message: "Budget tier must be budget, standard, premium, or luxury"
      }
    },
    interests: {
      type: [
        {
          type: String,
          trim: true,
          lowercase: true,
          minlength: [2, "Interest must be at least 2 characters"],
          maxlength: [60, "Interest cannot exceed 60 characters"]
        }
      ],
      required: [true, "At least one interest is required"],
      validate: {
        validator(value: string[]) {
          return value.length >= 1 && value.length <= 20;
        },
        message: "Trip must include between 1 and 20 interests"
      }
    },
    itinerary: {
      type: [itineraryDaySchema],
      default: [],
      validate: {
        validator(value: TripItineraryDay[]) {
          return value.length <= 90;
        },
        message: "Itinerary cannot exceed 90 days"
      }
    },
    estimatedBudget: {
      type: estimatedBudgetSchema,
      required: [true, "Estimated budget is required"]
    },
    hotels: {
      type: [hotelSchema],
      default: [],
      validate: {
        validator(value: TripHotel[]) {
          return value.length <= 25;
        },
        message: "Trip cannot include more than 25 hotels"
      }
    },
    packingList: {
      type: [
        {
          type: String,
          trim: true,
          minlength: [2, "Packing list item must be at least 2 characters"],
          maxlength: [100, "Packing list item cannot exceed 100 characters"]
        }
      ],
      default: [],
      validate: {
        validator(value: string[]) {
          return value.length <= 100;
        },
        message: "Packing list cannot exceed 100 items"
      }
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

tripSchema.index({ userId: 1, createdAt: -1 });
tripSchema.index({ userId: 1, destination: 1 });
tripSchema.index({ budgetTier: 1, durationDays: 1 });
tripSchema.index({ destination: "text", interests: "text" });

tripSchema.pre("validate", function validateTripShape() {
  const trip = this as TripDocument;

  if (trip.itinerary.length > trip.durationDays) {
    trip.invalidate(
      "itinerary",
      "Itinerary cannot contain more days than durationDays"
    );
  }

  const invalidDay = trip.itinerary.find(
    (entry: TripItineraryDay) => entry.day > trip.durationDays
  );

  if (invalidDay) {
    trip.invalidate(
      "itinerary",
      `Itinerary day ${invalidDay.day} cannot exceed durationDays`
    );
  }
});

export const TripModel = model<Trip>("Trip", tripSchema);
