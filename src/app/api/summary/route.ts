import type { NextRequest } from "next/server";
import { createRateLimiter } from "@/lib/rate-limit";

/**
 * Writes a one-line "what they sell" summary for a place Google has no
 * summary for, using Gemini grounded on Google Maps. Takes only a place ID:
 * the name and address come from Google, so visitors can't send their own
 * text to Gemini.
 */

const GEMINI_MODEL = process.env.GEMINI_MODEL ?? "gemini-3.5-flash-lite";
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;
const PLACE_URL = "https://places.googleapis.com/v1/places/";
const PLACE_ID_PATTERN = /^[A-Za-z0-9_-]{10,300}$/;
const MAX_SUMMARY_LENGTH = 200;
const CACHE_LIMIT = 2000;

// Each visitor: at most 20 summaries per 10 minutes.
const isAllowed = createRateLimiter(20, 10 * 60_000);

export type SummaryResponse = { summary: string | null };

// Summaries rarely change, so keep them for the life of the server.
// Storing the promise also merges simultaneous requests for one place.
const cache = new Map<string, Promise<string | null>>();

type PlaceDetails = {
  displayName?: { text: string };
  shortFormattedAddress?: string;
  primaryTypeDisplayName?: { text: string };
  location?: { latitude: number; longitude: number };
};

async function getPlaceDetails(
  placeId: string,
  apiKey: string,
): Promise<PlaceDetails | null> {
  const res = await fetch(PLACE_URL + placeId, {
    headers: {
      "X-Goog-Api-Key": apiKey,
      "X-Goog-FieldMask":
        "displayName,shortFormattedAddress,primaryTypeDisplayName,location",
    },
  });
  if (!res.ok) {
    console.error("Place details error", res.status, await res.text());
    return null;
  }
  return res.json();
}

async function writeSummary(
  place: PlaceDetails,
  apiKey: string,
): Promise<string | null> {
  const name = place.displayName?.text;
  if (!name) return null;

  const prompt = `You help shoppers find small local food businesses in Australia.
Business: ${name}
Address: ${place.shortFormattedAddress ?? "unknown"}
Google category: ${place.primaryTypeDisplayName?.text ?? "unknown"}

Look this business up on Google Maps. In one plain sentence of at most 20 words, say what food or products it sells to the public.
Only state facts you found about this specific business. Do not guess from the name or category.
If you cannot find reliable information about what it sells, reply with exactly: UNKNOWN`;

  const res = await fetch(GEMINI_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": apiKey,
    },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      tools: [{ googleMaps: {} }],
      ...(place.location && {
        toolConfig: { retrievalConfig: { latLng: place.location } },
      }),
    }),
  });
  if (!res.ok) {
    console.error("Gemini error", res.status, await res.text());
    throw new Error(`Gemini ${res.status}`);
  }

  const data: {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  } = await res.json();
  const text = (data.candidates?.[0]?.content?.parts ?? [])
    .map((part) => part.text ?? "")
    .join("")
    .trim();

  if (!text || /UNKNOWN/i.test(text) || text.length > MAX_SUMMARY_LENGTH) {
    return null;
  }
  return text;
}

function json(body: SummaryResponse, status = 200, cacheable = false) {
  return Response.json(body, {
    status,
    headers: cacheable
      ? { "Cache-Control": "public, max-age=86400, s-maxage=604800" }
      : { "Cache-Control": "no-store" },
  });
}

export async function GET(request: NextRequest) {
  const placesKey = process.env.PLACES_API_KEY;
  const geminiKey = process.env.GEMINI_API_KEY;
  if (!placesKey || !geminiKey) {
    return json({ summary: null }, 503);
  }

  if (!isAllowed(request)) {
    return json({ summary: null }, 429);
  }

  const placeId = request.nextUrl.searchParams.get("id") ?? "";
  if (!PLACE_ID_PATTERN.test(placeId)) {
    return json({ summary: null }, 400);
  }

  let pending = cache.get(placeId);
  if (!pending) {
    pending = getPlaceDetails(placeId, placesKey).then((place) =>
      place ? writeSummary(place, geminiKey) : null,
    );
    if (cache.size >= CACHE_LIMIT) {
      cache.delete(cache.keys().next().value!);
    }
    cache.set(placeId, pending);
  }

  try {
    const summary = await pending;
    return json({ summary }, 200, true);
  } catch {
    // Don't remember failures (for example, out of credit): retry next time.
    cache.delete(placeId);
    return json({ summary: null }, 502);
  }
}
