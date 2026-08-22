"use client";

import { useSyncExternalStore } from "react";

const TOUCH_QUERY = "(hover: none) and (pointer: coarse)";
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

type ConnectionLike = { saveData?: boolean };

function saveDataEnabled() {
  const connection = (navigator as Navigator & { connection?: ConnectionLike })
    .connection;
  return connection?.saveData === true;
}

function subscribe(onChange: () => void) {
  const queries = [
    window.matchMedia(TOUCH_QUERY),
    window.matchMedia(REDUCED_MOTION_QUERY),
  ];
  queries.forEach((q) => q.addEventListener("change", onChange));
  return () =>
    queries.forEach((q) => q.removeEventListener("change", onChange));
}

function getSnapshot() {
  if (window.matchMedia(TOUCH_QUERY).matches) return false;
  if (window.matchMedia(REDUCED_MOTION_QUERY).matches) return false;
  if (saveDataEnabled()) return false;
  return true;
}

/**
 * Whether this device should pay for the WebGL background: ~227 KB of
 * Three.js plus a continuous render loop. Touch devices, reduced-motion
 * users, and Save-Data clients get the flat background instead.
 */
export function useHeavyVisuals() {
  return useSyncExternalStore(
    subscribe,
    getSnapshot,
    () => useHeavyVisuals.serverSnapshot,
  );
}

// The server has no viewport to measure, so it must not emit a canvas.
useHeavyVisuals.serverSnapshot = false as const;
