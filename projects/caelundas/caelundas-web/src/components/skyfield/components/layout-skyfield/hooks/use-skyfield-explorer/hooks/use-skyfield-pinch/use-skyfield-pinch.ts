import { useState } from "react";

import type { UseSkyfieldPinchResult } from "./use-skyfield-pinch.types";

// 🧩 Hook

/**
 * Zooms the skyfield by the spread of two fingers; other pointers pass through.
 */
export function useSkyfieldPinch(): UseSkyfieldPinchResult {
  // 🪝 Hooks
  const [pinch] = useState(createPinch);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...pinch };
}

// 🔏 Private Functions

/** Tracks the fingers down, from the first until all are up. */
function createPinch(): UseSkyfieldPinchResult {
  const fingers = new Map<number, Readonly<{ x: number; y: number }>>();
  let start: null | {
    fieldOfViewDegrees: number;
    pointerIds: number[];
    spread: number;
  } = null;
  // Set by a pinch: no finger pans or clicks until all are up.
  let pinched = false;

  return {
    lift: (event, writeZoom) => {
      const taken = pinched;

      if (!fingers.delete(event.pointerId)) {
        return false;
      }

      if (start?.pointerIds.includes(event.pointerId)) {
        start = null;
        writeZoom();
      }

      pinched &&= fingers.size > 0;

      return taken;
    },
    move: (event, zoomTo) => {
      if (!fingers.has(event.pointerId)) {
        return false;
      }

      fingers.set(event.pointerId, { x: event.clientX, y: event.clientY });

      if (start?.pointerIds.includes(event.pointerId)) {
        const spread = measureSpread(fingers);

        if (start.spread > 0 && spread > 0) {
          zoomTo((start.fieldOfViewDegrees * start.spread) / spread);
        }
      }

      return pinched;
    },
    press: (event, readFieldOfView) => {
      if (event.pointerType !== "touch") {
        return false;
      }

      // A primary touch is the only one down, so any other was never lifted.
      if (event.isPrimary) {
        fingers.clear();
        start = null;
        pinched = false;
      }

      fingers.set(event.pointerId, { x: event.clientX, y: event.clientY });

      if (fingers.size === 2) {
        pinched = true;
        start = {
          fieldOfViewDegrees: readFieldOfView(),
          pointerIds: [...fingers.keys()],
          spread: measureSpread(fingers),
        };
      }

      return pinched;
    },
  };
}

/** The distance between the first two fingers down. */
function measureSpread(
  fingers: ReadonlyMap<number, Readonly<{ x: number; y: number }>>,
): number {
  const [first, second] = fingers.values();

  return first === undefined || second === undefined
    ? 0
    : Math.hypot(second.x - first.x, second.y - first.y);
}
