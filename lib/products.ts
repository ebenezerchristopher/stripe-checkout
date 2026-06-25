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
    priceId: "price_starter_replace_me",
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
    priceId: "price_pro_replace_me",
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
    priceId: "price_business_replace_me",
  },
];

export function getTierById(id: string): Tier | undefined {
  return TIERS.find((t) => t.id === id);
}
