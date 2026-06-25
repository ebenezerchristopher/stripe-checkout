export type Tier = {
  id: "starter" | "pro" | "business";
  name: string;
  price: number;
  interval: "month";
  tagline: string;
  features: string[];
  highlighted: boolean;
  priceId: string;
};

export const TIERS: Tier[] = [
  {
    id: "starter",
    name: "Starter",
    price: 9,
    interval: "month",
    tagline: "For trying things out",
    features: [
      "1 project",
      "Community support",
      "Basic analytics",
    ],
    highlighted: false,
    priceId: "price_1TmI3rAwTqkT4vi7dQQc6Zo1",
  },
  {
    id: "pro",
    name: "Pro",
    price: 29,
    interval: "month",
    tagline: "For growing teams",
    features: [
      "Unlimited projects",
      "Priority email support",
      "Advanced analytics",
      "Team collaboration",
    ],
    highlighted: true,
    priceId: "price_1TmI4XAwTqkT4vi7ZofZuS5R",
  },
  {
    id: "business",
    name: "Business",
    price: 99,
    interval: "month",
    tagline: "For scale",
    features: [
      "Everything in Pro",
      "SSO + audit log",
      "Dedicated success manager",
      "99.9% uptime SLA",
    ],
    highlighted: false,
    priceId: "price_1TmI4yAwTqkT4vi7K6Z7W3Ad",
  },
];

export function getTierById(id: string): Tier | undefined {
  return TIERS.find((t) => t.id === id);
}
