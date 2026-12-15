"use client";

import { useState } from "react";
import CardList from "@/components/CardList";
import PlaceCard from "@/components/PlaceCard";
import {
  CATEGORIES,
  type Category,
  type Coords,
  type Place,
  type PlacesResponse,
} from "@/lib/places";

type NearbyResultsProps = {
  /** The first, combined search. null while loading. */
  places: Place[] | null;
  coords: Coords | null;
  onBack: () => void;
};

type Filter = Category | "all";

type OptionResult =
  | { kind: "loading" }
  | { kind: "loaded"; places: Place[] }
  | { kind: "error"; message: string };

const MAX_RESULTS = 20;

function byDistance(a: Place, b: Place) {
  return (
    (a.distanceKm ?? Number.POSITIVE_INFINITY) -
    (b.distanceKm ?? Number.POSITIVE_INFINITY)
  );
}

export default function NearbyResults({
  places,
  coords,
  onBack,
}: NearbyResultsProps) {
  const [filter, setFilter] = useState<Filter>("all");
  const [smallFirst, setSmallFirst] = useState(false);
  // Each option is searched once, the first time its button is tapped.
  const [options, setOptions] = useState<
    Partial<Record<Category, OptionResult>>
  >({});

  async function loadOption(id: Category) {
    if (!coords) return;
    const existing = options[id];
    if (existing && existing.kind !== "error") return;

    setOptions((prev) => ({ ...prev, [id]: { kind: "loading" } }));
    try {
      const res = await fetch(
        `/api/local?lat=${coords.latitude}&lng=${coords.longitude}&option=${id}`,
      );
      const data: PlacesResponse = await res.json();
      setOptions((prev) => ({
        ...prev,
        [id]:
          "error" in data
            ? { kind: "error", message: data.error }
            : { kind: "loaded", places: data.places },
      }));
    } catch {
      setOptions((prev) => ({
        ...prev,
        [id]: {
          kind: "error",
          message: "Couldn't load this right now. Please try again.",
        },
      }));
    }
  }

  function selectFilter(id: Filter) {
    setFilter(id);
    if (id !== "all") void loadOption(id);
  }

  const option = filter === "all" ? undefined : options[filter];
  const optionLoading = option?.kind === "loading";

  let filtered: Place[] = [];
  if (places) {
    if (filter === "all") {
      filtered = places;
    } else {
      // Combine what the first search already found with the option's own.
      const byId = new Map<string, Place>();
      for (const place of places) {
        if (place.categories.includes(filter)) byId.set(place.id, place);
      }
      if (option?.kind === "loaded") {
        for (const place of option.places) {
          if (!byId.has(place.id)) byId.set(place.id, place);
        }
      }
      filtered = [...byId.values()].sort(byDistance);
    }
  }

  // "Smaller first" puts the businesses with the fewest Google reviews on
  // top, keeping distance as a tiebreak.
  const sorted = smallFirst
    ? [...filtered].sort(
        (a, b) => (a.ratingCount ?? 0) - (b.ratingCount ?? 0) || byDistance(a, b),
      )
    : filtered;
  const visible = sorted.slice(0, MAX_RESULTS);

  const filters: { id: Filter; label: string }[] = [
    { id: "all", label: "All" },
    ...CATEGORIES.map(({ id, label }) => ({ id, label })),
  ];

  return (
    <div className="flex flex-1 flex-col gap-3 py-4">
      <div className="flex items-baseline justify-between px-2">
        <h2 className="text-2xl font-black leading-tight tracking-tight">
          Locals <span className="text-emerald-600">near you</span>
        </h2>
        <button
          type="button"
          onClick={onBack}
          className="text-xs font-semibold text-zinc-500 underline underline-offset-4 hover:text-zinc-900"
        >
          Back
        </button>
      </div>

      <div
        role="group"
        aria-label="Filter by type"
        className="flex gap-2 overflow-x-auto px-2 pb-1"
      >
        {filters.map(({ id, label }) => {
          const active = filter === id;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              disabled={places === null}
              onClick={() => selectFilter(id)}
              className={`h-9 shrink-0 rounded-full border px-3 text-xs font-semibold transition-colors disabled:opacity-50 ${
                active
                  ? "border-emerald-600 bg-emerald-600 text-white"
                  : "border-zinc-300 text-zinc-700 hover:border-emerald-600"
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={smallFirst}
        onClick={() => setSmallFirst((on) => !on)}
        title="Shows places with fewer reviews at the top"
        className="flex w-full items-center justify-between gap-3 border-b-2 border-emerald-800 bg-emerald-600 px-2 py-2.5 text-left text-white"
      >
        <span className="text-xs font-semibold">Smaller businesses first</span>
        <span
          aria-hidden="true"
          className={`relative h-6 w-10 shrink-0 rounded-full transition-colors ${
            smallFirst ? "bg-white" : "bg-emerald-800"
          }`}
        >
          <span
            className={`absolute top-0.5 left-0.5 size-5 rounded-full shadow transition-transform ${
              smallFirst ? "translate-x-4 bg-emerald-600" : "bg-white"
            }`}
          />
        </span>
      </button>

      {option?.kind === "error" && (
        <p role="alert" className="px-2 text-xs text-red-700">
          {option.message}
        </p>
      )}

      {places === null || (optionLoading && visible.length === 0) ? (
        <>
          <p className="sr-only" role="status">
            Loading local businesses near you
          </p>
          <CardList />
        </>
      ) : visible.length === 0 ? (
        <p className="px-2 text-sm text-zinc-600" role="status">
          Nothing found nearby yet. Try another option or another spot.
        </p>
      ) : (
        <>
          {optionLoading && (
            <p className="px-2 text-xs text-zinc-500" role="status">
              Finding more…
            </p>
          )}
          <ul className="flex w-full flex-col gap-2">
            {visible.map((place) => (
              <PlaceCard key={place.id} place={place} />
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
