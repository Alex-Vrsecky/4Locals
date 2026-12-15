"use client";

import { useEffect } from "react";

/**
 * Blocks pinch zoom. iOS Safari ignores `user-scalable=no` in the viewport
 * meta tag, so the gestures have to be cancelled in JavaScript.
 */
export default function DisableZoom() {
  useEffect(() => {
    const prevent = (event: Event) => event.preventDefault();
    const preventMultiTouch = (event: TouchEvent) => {
      if (event.touches.length > 1) event.preventDefault();
    };

    // Safari-only pinch events.
    document.addEventListener("gesturestart", prevent, { passive: false });
    document.addEventListener("gesturechange", prevent, { passive: false });
    document.addEventListener("gestureend", prevent, { passive: false });
    // Two-finger moves in every other browser.
    document.addEventListener("touchmove", preventMultiTouch, {
      passive: false,
    });

    return () => {
      document.removeEventListener("gesturestart", prevent);
      document.removeEventListener("gesturechange", prevent);
      document.removeEventListener("gestureend", prevent);
      document.removeEventListener("touchmove", preventMultiTouch);
    };
  }, []);

  return null;
}
