import type { DashboardCategory } from "./dashboard-types";

export type RoutingSlot = {
  slug: string;
  title: string;
  filter: (cats: DashboardCategory[]) => DashboardCategory[];
};

export const ROUTING_SLOTS: RoutingSlot[] = [
  {
    slug: "investments",
    title: "Investments",
    filter: (cats) => cats.filter((c) => c.type === "INVESTMENT"),
  },
  {
    slug: "insurance",
    title: "Insurance",
    filter: (cats) => cats.filter((c) => c.type === "EXPENSE" && c.name.toLowerCase() === "insurance"),
  },
  {
    slug: "subscriptions",
    title: "Subscriptions",
    filter: (cats) => cats.filter((c) => c.type === "EXPENSE" && c.name.toLowerCase() === "subscriptions"),
  },
  {
    slug: "household",
    title: "Household",
    filter: (cats) => cats.filter((c) => c.type === "EXPENSE" && c.name.toLowerCase() === "household"),
  },
  {
    slug: "sinking",
    title: "Sinking Funds",
    filter: (cats) => cats.filter((c) => c.type === "SINKING_FUND"),
  },
];
