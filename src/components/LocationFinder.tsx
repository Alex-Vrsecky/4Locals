"use client";

import Image from "next/image";
import { useState } from "react";
import AboutSection from "@/components/AboutSection";
import LocationButton from "@/components/LocationButton";
import NearbyResults from "@/components/NearbyResults";
import NewsSection from "@/components/NewsSection";
import type { Coords, Place, PlacesResponse } from "@/lib/places";

type Status =
  | { kind: "idle" }
  | { kind: "locating" }
  | { kind: "loading"; coords: Coords }
  | { kind: "results"; coords: Coords; places: Place[] }
  | { kind: "error"; message: string };

function getPosition(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    if (!("geolocation" in navigator)) {
      reject(new Error("Your browser can't share your location."));
      return;
    }
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: false,
      timeout: 15_000,
      maximumAge: 5 * 60_000,
    });
  });
}

function locationErrorMessage(error: unknown) {
  if (
    typeof GeolocationPositionError !== "undefined" &&
    error instanceof GeolocationPositionError
  ) {
    return error.code === error.PERMISSION_DENIED
      ? "Location access is blocked. Allow it in your browser settings, then try again."
      : "We couldn't find your location. Please try again.";
  }
  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";
}

export default function LocationFinder() {
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  async function findLocals() {
    setStatus({ kind: "locating" });

    let position: GeolocationPosition;
    try {
      position = await getPosition();
    } catch (error) {
      setStatus({ kind: "error", message: locationErrorMessage(error) });
      return;
    }

    const { latitude, longitude } = position.coords;
    const coords = { latitude, longitude };
    setStatus({ kind: "loading", coords });
    try {
      const res = await fetch(`/api/local?lat=${latitude}&lng=${longitude}`);
      const data: PlacesResponse = await res.json();
      if ("error" in data) {
        setStatus({ kind: "error", message: data.error });
        return;
      }
      setStatus({ kind: "results", coords, places: data.places });
    } catch {
      setStatus({
        kind: "error",
        message: "Couldn't load local businesses right now. Please try again.",
      });
    }
  }

  if (status.kind === "loading" || status.kind === "results") {
    return (
      <NearbyResults
        places={status.kind === "results" ? status.places : null}
        coords={status.coords}
        onBack={() => setStatus({ kind: "idle" })}
      />
    );
  }

  return (
    <>
      <section className="relative flex min-h-[calc(100svh-var(--header-height))] flex-col items-center justify-center gap-3 px-4">
        <LocationButton
          onClick={findLocals}
          busy={status.kind === "locating"}
        />
        {status.kind === "error" && (
          <p
            role="alert"
            className="max-w-xs text-center text-xs leading-snug text-red-700"
          >
            {status.message}
          </p>
        )}
        <a
          href="#switch-to-local"
          aria-label="Scroll down for more"
          className="absolute bottom-4 left-1/2 flex size-11 -translate-x-1/2 items-center justify-center text-emerald-600 hover:text-emerald-700"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="size-6 motion-safe:animate-bounce"
          >
            <path d="M6 9l6 6 6-6" />
          </svg>
        </a>
      </section>
      <section
        id="switch-to-local"
        className="flex scroll-mt-(--header-height) flex-col gap-6 bg-emerald-600 px-2 py-10 text-white"
      >
        <h2 className="text-2xl font-black leading-tight tracking-tight">
          Woolworths lost $180M. Switch to local.
        </h2>
        <figure className="border-l-2 border-emerald-300 pl-3">
          <blockquote className="text-sm italic leading-snug text-white">
            &ldquo;The cyberattacks have cut about $180 million from
            Woolworths&apos; sales in six days, and the supermarket giant still
            can&apos;t say when online shopping will be back.&rdquo;
          </blockquote>
          <figcaption className="mt-2 text-[10px] font-medium text-emerald-100">
            &mdash;{" "}
            <a
              href="https://www.forbes.com.au/news/innovation/woolworths-cyberattack-sales-180-million/"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-4 hover:text-white"
            >
              Forbes Australia, 14 Dec 2026
            </a>
          </figcaption>
        </figure>
        <div className="flow-root">
          <div className="relative float-right mb-2 ml-3 aspect-5/4 w-[45%] overflow-hidden bg-emerald-700">
            <Image
              src="/woolworths-store.jpg"
              alt="Shopper with a trolley walking into a Woolworths supermarket"
              fill
              sizes="45vw"
              className="object-cover"
            />
          </div>
          <div className="space-y-3 text-xs leading-relaxed text-emerald-50">
            <p>
              While the giants leak our data and chase profit, the little guy
              keeps showing up. Local grocers, farmers and butchers doing the
              right thing, and doing it tough.
            </p>
            <p>
              They&apos;re up before dawn, wearing rising rents and power bills,
              and still taking the time to know your name. Spend with them and
              more of every dollar stays in your community, paying local wages
              and keeping your neighbourhood alive.
            </p>
            <p className="font-semibold text-white">
              It&apos;s time to turn our focus, and our dollars, back to them.
            </p>
          </div>
        </div>
      </section>
      <NewsSection />
      <AboutSection />
    </>
  );
}
