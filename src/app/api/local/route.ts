import type { NextRequest } from "next/server";
import {
  ALL_EXCLUDED_TYPES,
  ALL_PLACE_TYPES,
  CATEGORIES,
  type CategoryConfig,
  categoryForType,
  type Coords,
  distanceKm,
  GENERIC_SUMMARY,
  isExcludedChain,
  type Place,
  type PlacesResponse,
  SHOP_TYPES,
} from "@/lib/places";
import { createRateLimiter } from "@/lib/rate-limit";

/**
 * Cost-conscious local search. Every Google request is billed, so:
 * - without ?option, one combined Nearby Search covers every shop type;
 * - with ?option, only that option is searched (when its button is tapped).
 */

const NEARBY_URL = "https://places.googleapis.com/v1/places:searchNearby";
const TEXT_URL = "https://places.googleapis.com/v1/places:searchText";
const SEARCH_RADIUS_METERS = 30_000;
const SEARCH_RADIUS_KM = SEARCH_RADIUS_METERS / 1000;
const RESULTS_PER_SEARCH = 20; // Google's maximum per request

// Each visitor: at most 15 searches per 10 minutes.
const isAllowed = createRateLimiter(15, 10 * 60_000);

const FIELD_MASK = [
  "places.id",
  "places.displayName",
  "places.primaryType",
  "places.shortFormattedAddress",
  "places.formattedAddress",
  "places.editorialSummary",
  "places.generativeSummary",
  "places.location",
  "places.rating",
  "places.userRatingCount",
  "places.googleMapsUri",
  "places.businessStatus",
].join(",");

type ApiPlace = {
  id: string;
  displayName?: { text: string };
  primaryType?: string;
  shortFormattedAddress?: string;
  formattedAddress?: string;
  editorialSummary?: { text: string };
  generativeSummary?: { overview?: { text: string } };
  location?: Coords;
  rating?: number;
  userRatingCount?: number;
  googleMapsUri?: string;
  businessStatus?: string;
};

function json(body: PlacesResponse, status = 200) {
  return Response.json(body, { status });
}

async function callPlaces(
  url: string,
  apiKey: string,
  body: object,
): Promise<ApiPlace[]> {
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": apiKey,
      "X-Goog-FieldMask": FIELD_MASK,
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    throw new Error(`Places API ${res.status}: ${await res.text()}`);
  }
  const data: { places?: ApiPlace[] } = await res.json();
  return data.places ?? [];
}

function nearbySearch(
  apiKey: string,
  origin: Coords,
  placeTypes: string[],
  excludedTypes: string[] = [],
) {
  return callPlaces(NEARBY_URL, apiKey, {
    includedPrimaryTypes: placeTypes,
    excludedPrimaryTypes: excludedTypes,
    maxResultCount: RESULTS_PER_SEARCH,
    rankPreference: "DISTANCE",
    locationRestriction: {
      circle: { center: origin, radius: SEARCH_RADIUS_METERS },
    },
  });
}

async function textSearch(apiKey: string, origin: Coords, query: string) {
  const places = await callPlaces(TEXT_URL, apiKey, {
    textQuery: query,
    pageSize: RESULTS_PER_SEARCH,
    rankPreference: "DISTANCE",
    locationBias: {
      circle: { center: origin, radius: SEARCH_RADIUS_METERS },
    },
  });
  // Text search also returns restaurants and delivery services.
  return places.filter(
    (place) => place.primaryType && SHOP_TYPES.has(place.primaryType),
  );
}

function toPlace(
  place: ApiPlace,
  origin: Coords,
  category: CategoryConfig | null,
): Place {
  const aiSummary = place.generativeSummary?.overview?.text;
  return {
    id: place.id,
    name: place.displayName?.text ?? "Unnamed business",
    categories: category ? [category.id] : [],
    address: place.shortFormattedAddress ?? place.formattedAddress ?? null,
    summary:
      aiSummary ??
      place.editorialSummary?.text ??
      category?.fallbackSummary ??
      GENERIC_SUMMARY,
    summaryIsAi: Boolean(aiSummary),
    rating: place.rating ?? null,
    ratingCount: place.userRatingCount ?? null,
    mapsUrl: place.googleMapsUri ?? null,
    distanceKm: place.location ? distanceKm(origin, place.location) : null,
  };
}

function keepPlace(place: ApiPlace) {
  return place.businessStatus !== "CLOSED_PERMANENTLY";
}

function keepResult(place: Place) {
  return (
    !isExcludedChain(place.name) &&
    // Text search only biases towards the area, so enforce the radius.
    (place.distanceKm === null || place.distanceKm <= SEARCH_RADIUS_KM)
  );
}

/** One request: the nearest shops of every type, sorted into options. */
async function searchAll(apiKey: string, origin: Coords): Promise<Place[]> {
  const places = await nearbySearch(
    apiKey,
    origin,
    ALL_PLACE_TYPES,
    ALL_EXCLUDED_TYPES,
  );
  return places
    .filter(keepPlace)
    .map((place) => {
      const id = categoryForType(place.primaryType);
      const category = CATEGORIES.find((c) => c.id === id) ?? null;
      return toPlace(place, origin, category);
    })
    .filter(keepResult);
}

/** One or two requests: a single option, when its button is tapped. */
async function searchOption(
  apiKey: string,
  origin: Coords,
  category: CategoryConfig,
): Promise<Place[]> {
  const { placeTypes, textQuery, excludedTypes } = category;
  const [byType, byText] = await Promise.all([
    placeTypes ? nearbySearch(apiKey, origin, placeTypes, excludedTypes) : [],
    textQuery ? textSearch(apiKey, origin, textQuery) : [],
  ]);

  const byId = new Map<string, Place>();
  for (const place of [...byType, ...byText].filter(keepPlace)) {
    if (!byId.has(place.id)) {
      byId.set(place.id, toPlace(place, origin, category));
    }
  }
  return [...byId.values()].filter(keepResult);
}

export async function GET(request: NextRequest) {
  const apiKey = process.env.PLACES_API_KEY;
  if (!apiKey) {
    return json({ error: "Local search isn't set up yet." }, 500);
  }

  if (!isAllowed(request)) {
    return json(
      { error: "You've searched a lot just now. Please try again soon." },
      429,
    );
  }

  const params = request.nextUrl.searchParams;
  const latitude = Number(params.get("lat"));
  const longitude = Number(params.get("lng"));
  if (
    !params.has("lat") ||
    !params.has("lng") ||
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    Math.abs(latitude) > 90 ||
    Math.abs(longitude) > 180
  ) {
    return json({ error: "A valid location is required." }, 400);
  }

  const optionId = params.get("option");
  const option = optionId
    ? CATEGORIES.find((category) => category.id === optionId)
    : null;
  if (optionId && !option) {
    return json({ error: "Unknown option." }, 400);
  }

  const origin = { latitude, longitude };

  let places: Place[];
  try {
    places = option
      ? await searchOption(apiKey, origin, option)
      : await searchAll(apiKey, origin);
  } catch (error) {
    console.error(error);
    return json({ error: "Couldn't load local businesses right now." }, 502);
  }

  places.sort(
    (a, b) =>
      (a.distanceKm ?? Number.POSITIVE_INFINITY) -
      (b.distanceKm ?? Number.POSITIVE_INFINITY),
  );

  return json({ places });
}
