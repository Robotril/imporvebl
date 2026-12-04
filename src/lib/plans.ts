// Listing plans. Prices are PROPOSED launch figures for review before launch;
// payments need a provider (Stripe recommended) — see README "Payments".
export const PLANS = [
  {
    id: "free",
    name: "Free",
    price: 0,
    period: "forever",
    summary: "Be found. Every business in The Bahamas can have one, with or without a website.",
    includes: ["Business name, category and location", "Basic description and services", "Phone, email and website", "Full eligibility for organic search", "Reviews and corrections from customers"],
  },
  {
    id: "featured",
    name: "Featured",
    price: 49,
    period: "per month",
    summary: "Stand out in a labelled placement above the results for your category and island.",
    includes: ["Everything in Free", "Sponsored placement for your category and island, always labelled", "Logo and photos", "Expanded description and social links", "A promotional offer shown on your listing"],
  },
  {
    id: "premium",
    name: "Premium",
    price: 149,
    period: "per month",
    summary: "The most visibility, plus the numbers to see what it's doing for you.",
    includes: ["Everything in Featured", "Priority among sponsored placements and the homepage", "Photo gallery and video", "Multiple offers and events", "Analytics: impressions, profile views, calls, website and directions clicks"],
  },
] as const;
