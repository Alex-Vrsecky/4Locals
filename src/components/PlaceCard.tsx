"use client";

import { useState } from "react";
import type { Place } from "@/lib/places";

type GeminiState =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "done"; summary: string }
  | { kind: "none" };

/**
 * Asks Gemini (via /api/summary) what a shop sells. Only runs when the
 * visitor taps "What do they sell?", so each request is one someone wanted.
 */
function useGeminiSummary(placeId: string) {
  const [state, setState] = useState<GeminiState>({ kind: "idle" });

  async function request() {
    setState({ kind: "loading" });
    try {
      const res = await fetch(
        `/api/summary?id=${encodeURIComponent(placeId)}`,
      );
      const data: { summary: string | null } | null = res.ok
        ? await res.json()
        : null;
      setState(
        data?.summary
          ? { kind: "done", summary: data.summary }
          : { kind: "none" },
      );
    } catch {
      setState({ kind: "none" });
    }
  }

  return [state, request] as const;
}

function formatDistance(km: number) {
  return km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`;
}

export default function PlaceCard({ place }: { place: Place }) {
  const [gemini, askGemini] = useGeminiSummary(place.id);
  const geminiSummary = gemini.kind === "done" ? gemini.summary : null;
  const summary = geminiSummary ?? place.summary;
  const summaryIsAi = place.summaryIsAi || geminiSummary !== null;

  return (
    <li className="flex w-full items-stretch gap-3 bg-zinc-100 px-2 py-3">
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <h3 className="text-base font-bold leading-tight text-zinc-900">
          {place.name}
        </h3>
        <p className="relative truncate text-xs text-zinc-500">
          {place.address}
          {place.rating !== null && (
            <>
              {place.address && <span aria-hidden="true"> · </span>}
              <span aria-hidden="true" className="text-[#E0A800]">
                ★
              </span>
              <span className="font-semibold text-zinc-700">
                {" "}
                {place.rating.toFixed(1)}
              </span>
              <span className="sr-only"> out of 5 stars</span>
              {place.ratingCount !== null && (
                <>
                  {" "}
                  ({place.ratingCount}
                  <span className="sr-only"> reviews</span>)
                </>
              )}
            </>
          )}
        </p>
        <p className="mt-0.5 line-clamp-2 text-xs leading-snug text-zinc-700">
          {summary}
          {summaryIsAi && (
            <span className="text-[10px] text-zinc-400">
              {" "}
              Summarized with Gemini
            </span>
          )}
        </p>
        {!place.summaryIsAi && gemini.kind !== "done" && (
          <p className="text-[11px]">
            {gemini.kind === "idle" && (
              <button
                type="button"
                onClick={askGemini}
                className="font-semibold text-emerald-700 underline underline-offset-4 hover:text-emerald-800"
              >
                What do they sell?
              </button>
            )}
            {gemini.kind === "loading" && (
              <span className="text-zinc-500" role="status">
                Looking it up…
              </span>
            )}
            {gemini.kind === "none" && (
              <span className="text-zinc-500" role="status">
                No more info found.
              </span>
            )}
          </p>
        )}
      </div>

      <div className="flex shrink-0 flex-col items-end justify-between gap-2">
        {place.distanceKm !== null && (
          <span className="text-xs font-semibold text-emerald-700">
            {formatDistance(place.distanceKm)}
          </span>
        )}
        {place.mapsUrl && (
          <a
            href={place.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open ${place.name} in Maps`}
            title="Open in Maps"
            className="inline-flex size-10 items-center justify-center rounded-full bg-emerald-600 text-white transition-colors hover:bg-emerald-700 active:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-5"
            >
              <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" />
              <circle cx="12" cy="9.5" r="2.5" />
            </svg>
          </a>
        )}
      </div>
    </li>
  );
}
