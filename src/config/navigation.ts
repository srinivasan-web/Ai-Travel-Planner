import {
  BarChart3,
  Bot,
  BriefcaseBusiness,
  CircleDollarSign,
  Home,
  Hotel,
  Luggage,
  MapPinned,
  MessageSquareText,
  Settings,
  ShieldAlert,
  UserRound
} from "lucide-react";

export const dashboardNavigation = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: Home
  },
  {
    label: "Trips",
    href: "/trips",
    icon: MapPinned
  },
  {
    label: "Create Trip",
    href: "/trips/new",
    icon: Bot
  },
  {
    label: "Budget",
    href: "/budget",
    icon: CircleDollarSign
  },
  {
    label: "Hotels",
    href: "/hotels",
    icon: Hotel
  },
  {
    label: "Packing",
    href: "/packing",
    icon: Luggage
  },
  {
    label: "Risk",
    href: "/risk",
    icon: ShieldAlert
  },
  {
    label: "Chat",
    href: "/chat",
    icon: MessageSquareText
  },
  {
    label: "Expenses",
    href: "/expenses",
    icon: BarChart3
  },
  {
    label: "Profile",
    href: "/profile",
    icon: UserRound
  },
  {
    label: "Settings",
    href: "/settings",
    icon: Settings
  }
];

export const quickActions = [
  {
    label: "Generate Kyoto itinerary",
    href: "/trips/new?destination=Kyoto",
    icon: Bot
  },
  {
    label: "Compare saved trips",
    href: "/dashboard?view=comparison",
    icon: BriefcaseBusiness
  },
  {
    label: "Open travel chat",
    href: "/chat",
    icon: MessageSquareText
  },
  {
    label: "Review budget dashboard",
    href: "/budget",
    icon: CircleDollarSign
  },
  {
    label: "Open packing checklist",
    href: "/packing",
    icon: Luggage
  },
  {
    label: "Check travel risk",
    href: "/risk",
    icon: ShieldAlert
  }
];
