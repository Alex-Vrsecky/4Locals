export type Category =
  | "produce"
  | "meat"
  | "seafood"
  | "bakery"
  | "deli"
  | "farm"
  | "grocery";

export type CategoryConfig = {
  id: Category;
  label: string;
  /** Shown on a card when Google has no summary for the place. */
  fallbackSummary: string;
  /** Google Places primary types, searched with Nearby Search. */
  placeTypes?: string[];
  /**
   * Free-text query, for products Google has no place type for. Results are
   * kept only if their primary type is in SHOP_TYPES.
   */
  textQuery?: string;
  /** Sub-types to leave out of placeTypes results. */
  excludedTypes?: string[];
};

export const CATEGORIES: CategoryConfig[] = [
  {
    id: "produce",
    label: "Fresh produce",
    fallbackSummary: "Fresh fruit and vegetables.",
    textQuery: "greengrocer",
    placeTypes: ["farmers_market"],
  },
  {
    id: "meat",
    label: "Meat",
    fallbackSummary: "Fresh meat and poultry.",
    placeTypes: ["butcher_shop"],
  },
  {
    id: "seafood",
    label: "Seafood",
    fallbackSummary: "Fresh fish and seafood.",
    textQuery: "fishmonger seafood",
  },
  {
    id: "bakery",
    label: "Bread & cakes",
    fallbackSummary: "Bread, cakes and baked goods.",
    placeTypes: ["bakery"],
    excludedTypes: ["donut_shop"],
  },
  {
    id: "deli",
    label: "Deli",
    fallbackSummary: "Deli goods and fine foods.",
    placeTypes: ["deli"],
  },
  {
    id: "farm",
    label: "Farm gate",
    fallbackSummary: "Local farm.",
    placeTypes: ["farm", "ranch"],
  },
  {
    id: "grocery",
    label: "Groceries",
    fallbackSummary: "Groceries and pantry staples.",
    placeTypes: [
      "grocery_store",
      "supermarket",
      "asian_grocery_store",
      "health_food_store",
    ],
  },
];

/**
 * Maps a place's primary type to an option, for the single combined search.
 * Google also returns sub-types (cake_shop under bakery, vineyard under farm).
 */
const TYPE_TO_CATEGORY: Record<string, Category> = {
  farmers_market: "produce",
  butcher_shop: "meat",
  bakery: "bakery",
  cake_shop: "bakery",
  pastry_shop: "bakery",
  bagel_shop: "bakery",
  deli: "deli",
  farm: "farm",
  ranch: "farm",
  vineyard: "farm",
  winery: "farm",
  grocery_store: "grocery",
  supermarket: "grocery",
  discount_supermarket: "grocery",
  asian_grocery_store: "grocery",
  health_food_store: "grocery",
};

export function categoryForType(primaryType: string | undefined) {
  return primaryType ? (TYPE_TO_CATEGORY[primaryType] ?? null) : null;
}

/** Every place type, for the one combined search run on "My location". */
export const ALL_PLACE_TYPES = [
  ...new Set(CATEGORIES.flatMap((category) => category.placeTypes ?? [])),
];
export const ALL_EXCLUDED_TYPES = [
  ...new Set(CATEGORIES.flatMap((category) => category.excludedTypes ?? [])),
];

export const GENERIC_SUMMARY = "Local food business.";

/** Primary types that count as a shop when they come from a text search. */
export const SHOP_TYPES = new Set([
  "grocery_store",
  "supermarket",
  "asian_grocery_store",
  "health_food_store",
  "food_store",
  "market",
  "farmers_market",
  "butcher_shop",
  "deli",
  "farm",
]);

export type Place = {
  id: string;
  name: string;
  /** Every option this place was found under. */
  categories: Category[];
  address: string | null;
  summary: string;
  /** True when the summary was written by Google's AI and needs a disclosure. */
  summaryIsAi: boolean;
  rating: number | null;
  ratingCount: number | null;
  mapsUrl: string | null;
  distanceKm: number | null;
};

export type PlacesResponse = { places: Place[] } | { error: string };

export type Coords = { latitude: number; longitude: number };

/**
 * Big chains we never list. Matched as whole words against the place name,
 * case-insensitive. Covers listed companies (and their store brands) plus a
 * few large national chains.
 */
const EXCLUDED_CHAINS = [
  // ASX / overseas listed
  "woolworths",
  "woolies",
  "coles",
  "costco",
  "donut king", // Retail Food Group
  "brumby's",
  "brumbys",
  "michel's patisserie",
  // Large national chains
  "aldi",
  "harris farm",
  "7-eleven",
  "bakers delight",
  "baker's delight",
  "muffin break",
  "daniel's donuts",
  "daniels donuts",
];

const chainPattern = new RegExp(
  `\\b(${EXCLUDED_CHAINS.map((name) =>
    name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
  ).join("|")})\\b`,
  "i",
);

export function isExcludedChain(name: string) {
  // Google names often use curly apostrophes ("Daniel’s").
  return chainPattern.test(name.replace(/[\u2018\u2019`]/g, "'"));
}

const EARTH_RADIUS_KM = 6371;

export function distanceKm(
  a: { latitude: number; longitude: number },
  b: { latitude: number; longitude: number },
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.latitude - a.latitude);
  const dLng = toRad(b.longitude - a.longitude);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.latitude)) *
      Math.cos(toRad(b.latitude)) *
      Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h));
}
