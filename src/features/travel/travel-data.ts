import type {
  BudgetCategory,
  HotelRecommendation,
  ItineraryDay,
  PackingGroup,
  RiskSignal,
  SavedTrip,
  TravelStyleLabel,
  ExpenseItem
} from "@/types/travel";

export const destinationSuggestions = [
  "Kyoto, Japan",
  "Lisbon, Portugal",
  "Banff, Canada",
  "Barcelona, Spain",
  "Seoul, South Korea",
  "Reykjavik, Iceland",
  "Queenstown, New Zealand",
  "Marrakesh, Morocco"
];

export const interestOptions = [
  "Food",
  "Museums",
  "Architecture",
  "Nature",
  "Nightlife",
  "Shopping",
  "Wellness",
  "Hidden gems",
  "Family friendly",
  "Photography",
  "Local transit",
  "Remote work"
];

export const travelStyles: TravelStyleLabel[] = [
  "Relaxed",
  "Balanced",
  "Adventure",
  "Culture",
  "Family",
  "Remote Work"
];

export const savedTrips: SavedTrip[] = [
  {
    id: "demo",
    destination: "Kyoto, Japan",
    region: "Kansai",
    image:
      "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80",
    dates: "Apr 12 - Apr 19",
    days: 7,
    budget: 2400,
    status: "AI ready",
    score: 94,
    interests: ["Food", "Architecture", "Hidden gems"]
  },
  {
    id: "lisbon",
    destination: "Lisbon, Portugal",
    region: "Lisboa",
    image:
      "https://images.unsplash.com/photo-1501594907352-04cda38ebc29?auto=format&fit=crop&w=1200&q=80",
    dates: "May 4 - May 11",
    days: 8,
    budget: 1820,
    status: "Draft",
    score: 86,
    interests: ["Food", "Nightlife", "Local transit"]
  },
  {
    id: "banff",
    destination: "Banff, Canada",
    region: "Alberta",
    image:
      "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=80",
    dates: "Jun 8 - Jun 14",
    days: 7,
    budget: 2950,
    status: "Risk review",
    score: 78,
    interests: ["Nature", "Photography", "Adventure"]
  }
];

export const demoItinerary: ItineraryDay[] = [
  {
    id: "day-1",
    day: 1,
    title: "Arrival, Nishiki Market, and Gion at dusk",
    summary:
      "A soft landing day with food, transit orientation, and a cinematic evening walk.",
    activities: [
      {
        id: "act-1-1",
        timeOfDay: "Morning",
        title: "Arrive and settle near Karasuma",
        description:
          "Check in, activate transit cards, and take a short neighborhood walk to orient the group.",
        location: "Karasuma",
        cost: 22,
        duration: "2h",
        notes: "Keep this flexible if the flight is delayed.",
        category: "Logistics"
      },
      {
        id: "act-1-2",
        timeOfDay: "Afternoon",
        title: "Nishiki Market tasting route",
        description:
          "Sample tamagoyaki, yuba, mochi, and seasonal pickles with a short tea stop.",
        location: "Nishiki Market",
        cost: 38,
        duration: "3h",
        notes: "Go before 3 PM for the best shop selection.",
        category: "Food"
      },
      {
        id: "act-1-3",
        timeOfDay: "Evening",
        title: "Gion lanes and Yasaka Shrine",
        description:
          "Walk Hanamikoji, continue to Yasaka Shrine, then choose a low-key izakaya.",
        location: "Gion",
        cost: 54,
        duration: "3h",
        notes: "Respect photography restrictions in private lanes.",
        category: "Culture"
      }
    ]
  },
  {
    id: "day-2",
    day: 2,
    title: "Fushimi Inari and sake district",
    summary:
      "Early shrine trails, a restorative lunch, and an afternoon focused on local craft.",
    activities: [
      {
        id: "act-2-1",
        timeOfDay: "Morning",
        title: "Fushimi Inari upper loop",
        description:
          "Start before crowds, hike through torii gates, and descend through quieter side paths.",
        location: "Fushimi Inari Taisha",
        cost: 8,
        duration: "3.5h",
        notes: "Bring water and use the JR Nara line.",
        category: "Nature"
      },
      {
        id: "act-2-2",
        timeOfDay: "Afternoon",
        title: "Sake tasting in Fushimi",
        description:
          "Visit a sake museum, compare tasting flights, and add a canal-side coffee break.",
        location: "Fushimi Sake District",
        cost: 42,
        duration: "3h",
        notes: "Book tasting slots one week ahead.",
        category: "Food"
      },
      {
        id: "act-2-3",
        timeOfDay: "Evening",
        title: "Kamo River dinner walk",
        description:
          "Return north for riverside views and dinner in Pontocho after peak crowd time.",
        location: "Pontocho",
        cost: 68,
        duration: "2.5h",
        notes: "Ask for counter seats if available.",
        category: "Dining"
      }
    ]
  },
  {
    id: "day-3",
    day: 3,
    title: "Arashiyama with quieter detours",
    summary:
      "A classic west-side day redesigned around early starts and crowd avoidance.",
    activities: [
      {
        id: "act-3-1",
        timeOfDay: "Morning",
        title: "Bamboo grove and Okochi Sanso",
        description:
          "Enter the grove early, then continue to the villa gardens before tour groups arrive.",
        location: "Arashiyama",
        cost: 18,
        duration: "3h",
        notes: "Taxi back is worth it during rain.",
        category: "Scenic"
      },
      {
        id: "act-3-2",
        timeOfDay: "Afternoon",
        title: "Tenryu-ji and riverside lunch",
        description:
          "Pair temple gardens with a slow lunch near Togetsukyo Bridge.",
        location: "Tenryu-ji",
        cost: 45,
        duration: "3h",
        notes: "Choose garden entry if time is tight.",
        category: "Architecture"
      },
      {
        id: "act-3-3",
        timeOfDay: "Evening",
        title: "Onsen-style recovery block",
        description:
          "Keep the evening light with baths, laundry, and a simple ramen dinner.",
        location: "Central Kyoto",
        cost: 35,
        duration: "2h",
        notes: "Good buffer day before the east-side temple walk.",
        category: "Wellness"
      }
    ]
  }
];

export const budgetBreakdown: BudgetCategory[] = [
  { id: "flights", label: "Flight Cost", actual: 760, planned: 820, color: "#2563eb" },
  { id: "hotel", label: "Hotel Cost", actual: 910, planned: 940, color: "#4f46e5" },
  { id: "food", label: "Food Cost", actual: 420, planned: 480, color: "#0f766e" },
  { id: "activities", label: "Activities Cost", actual: 260, planned: 320, color: "#f59e0b" },
  { id: "buffer", label: "Emergency Buffer", actual: 180, planned: 260, color: "#64748b" }
];

export const hotelRecommendations: HotelRecommendation[] = [
  {
    id: "hotel-1",
    name: "Ace Hotel Kyoto",
    image:
      "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=1200&q=80",
    area: "Karasuma",
    rating: 4.7,
    nightlyRate: 238,
    category: "Mid Range",
    reason:
      "Best match for walkability, design quality, station access, and food routes.",
    tags: ["Walkable", "Design-led", "Transit"]
  },
  {
    id: "hotel-2",
    name: "The Millennials Kyoto",
    image:
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
    area: "Kawaramachi",
    rating: 4.4,
    nightlyRate: 86,
    category: "Budget",
    reason:
      "Efficient capsule-style stay with strong nightlife access and low daily cost.",
    tags: ["Budget", "Solo friendly", "Central"]
  },
  {
    id: "hotel-3",
    name: "Suiran, a Luxury Collection Hotel",
    image:
      "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80",
    area: "Arashiyama",
    rating: 4.8,
    nightlyRate: 642,
    category: "Luxury",
    reason:
      "High-end ryokan atmosphere near the river, ideal for a slower final night.",
    tags: ["Luxury", "Riverside", "Quiet"]
  }
];

export const packingGroups: PackingGroup[] = [
  {
    id: "documents",
    title: "Documents",
    description: "Identity, bookings, and trip-critical records.",
    items: [
      { id: "passport", label: "Passport and visa docs", done: true, essential: true },
      { id: "insurance", label: "Travel insurance PDF", done: true, essential: true },
      { id: "bookings", label: "Hotel and rail confirmations", done: false, essential: true }
    ]
  },
  {
    id: "clothing",
    title: "Clothing",
    description: "Seasonal layers for April in Kyoto.",
    items: [
      { id: "jacket", label: "Light rain jacket", done: false, essential: true },
      { id: "shoes", label: "Comfortable walking shoes", done: true, essential: true },
      { id: "layers", label: "Two breathable layers", done: false, essential: false }
    ]
  },
  {
    id: "tech",
    title: "Tech",
    description: "Power, connectivity, and capture gear.",
    items: [
      { id: "adapter", label: "Japan plug adapter", done: true, essential: true },
      { id: "battery", label: "Power bank", done: false, essential: true },
      { id: "camera", label: "Camera and SD cards", done: false, essential: false }
    ]
  }
];

export const riskSignals: RiskSignal[] = [
  {
    id: "weather",
    label: "Weather Risk",
    score: 34,
    tone: "low",
    recommendation:
      "Keep day 3 flexible because light spring rain can affect Arashiyama views."
  },
  {
    id: "safety",
    label: "Safety Risk",
    score: 18,
    tone: "low",
    recommendation:
      "General safety is strong. Watch late-night transit cutoffs around Gion."
  },
  {
    id: "crowds",
    label: "Crowd Risk",
    score: 72,
    tone: "medium",
    recommendation:
      "Move Fushimi Inari and Arashiyama to early mornings and reserve dinners."
  },
  {
    id: "budget",
    label: "Budget Risk",
    score: 46,
    tone: "medium",
    recommendation:
      "Hotel costs are stable, but restaurant spend needs a daily cap after day 4."
  }
];

export const expenseSeed: ExpenseItem[] = [
  {
    id: "exp-1",
    day: "Day 1",
    category: "Food",
    merchant: "Nishiki Market",
    amount: 38,
    note: "Market tasting route"
  },
  {
    id: "exp-2",
    day: "Day 1",
    category: "Transport",
    merchant: "ICOCA top-up",
    amount: 24,
    note: "Transit card"
  },
  {
    id: "exp-3",
    day: "Day 2",
    category: "Activities",
    merchant: "Fushimi sake museum",
    amount: 42,
    note: "Tasting tickets"
  },
  {
    id: "exp-4",
    day: "Day 3",
    category: "Hotels",
    merchant: "Ace Hotel Kyoto",
    amount: 238,
    note: "Nightly hold"
  }
];

export const chatStarters = [
  "Can you make day 2 more relaxed?",
  "Find a cheaper hotel near Karasuma.",
  "What should I pack for April rain?",
  "Which activities should move if it rains?"
];
