import {
  useLayoutEffect,
  useRef as useReference,
  useSyncExternalStore,
} from "react";

import { REDUCED_MOTION_QUERY } from "../../../../hooks/use-skyfield/skyfield.constants";

import {
  readSkyfieldIconLoads,
  subscribeSkyfieldIcons,
} from "./skyfield-icon.utilities";
import { paintSkyfieldCanvas } from "./skyfield-paint.utilities";

import type {
  SkyfieldDriftPhase,
  UseSkyfieldPaintProperties,
  UseSkyfieldPaintResult,
} from "./use-skyfield-paint.types";

// 🧩 Hook

/**
 * Paints the shapes onto a canvas, and turns a drifting one with a CSS
 * animation rather than repainting it.
 */
export function useSkyfieldPaint(
  properties: Readonly<UseSkyfieldPaintProperties>,
): UseSkyfieldPaintResult {
  const { drawn, drift, frame, period: siderealPeriod, shapes } = properties;

  // 🪝 Hooks
  const canvasReference = useReference<HTMLCanvasElement | null>(null);
  const phaseReference = useReference<SkyfieldDriftPhase>({
    markMs: 0,
    periodSeconds: undefined,
    rotationDegrees: 0,
    running: false,
    turn: 0,
  });
  const hidden = useSyncExternalStore(subscribeVisibility, readHidden);
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    readReducedMotion,
  );

  // A window moved to another screen changes this alone.
  const pixelRatio = useSyncExternalStore(subscribePixelRatio, readPixelRatio);

  // Re-read on subscribing, so a load after the first paint is still seen.
  const iconsLoaded = useSyncExternalStore(
    subscribeSkyfieldIcons,
    readSkyfieldIconLoads,
  );

  // 🏗 Setup
  const period = drift && !reducedMotion ? siderealPeriod : undefined;
  const { pole, rotationDegrees } = frame;

  // 💪 Handlers

  // ♻️ Lifecycle
  useLayoutEffect(() => {
    const canvas = canvasReference.current;

    if (canvas === null || hidden) {
      return;
    }

    paintSkyfieldCanvas(canvas, shapes, drawn.viewport);
    // A drifting disc is centred on the pole, which it turns about.
    canvas.style.position = "absolute";
    canvas.style.left = `${String(pole.x - drawn.pole.x)}px`;
    canvas.style.top = `${String(pole.y - drawn.pole.y)}px`;
    // A canvas wider than its container must not be shrunk to fit it.
    canvas.style.setProperty("max-width", "none");
  }, [drawn, hidden, iconsLoaded, pixelRatio, pole, shapes]);

  useLayoutEffect(() => {
    const canvas = canvasReference.current;

    if (canvas !== null) {
      turnCanvas(canvas, phaseReference.current, {
        hidden,
        period,
        rotationDegrees,
      });
    }
  }, [hidden, period, rotationDegrees]);

  // 🎁 Result
  return { canvasReference };
}

// 🔏 Private Functions

/** Adds the turn made since the last mark, if it was turning. */
function advancePhase(phase: SkyfieldDriftPhase, running: boolean): void {
  const now = performance.now();

  if (phase.running && phase.periodSeconds !== undefined) {
    phase.turn =
      (phase.turn + (now - phase.markMs) / 1000 / phase.periodSeconds) % 1;
  }

  phase.markMs = now;
  phase.running = running;
}

/** Whether the tab is hidden, when nothing is painted or turned. */
function readHidden(): boolean {
  return document.visibilityState === "hidden";
}

/** How many device pixels a CSS pixel takes. */
function readPixelRatio(): number {
  return globalThis.devicePixelRatio;
}

/** Whether the user prefers reduced motion. */
function readReducedMotion(): boolean {
  return globalThis.matchMedia(REDUCED_MOTION_QUERY).matches;
}

/** Calls back when the pixel ratio changes, watching the new one each time. */
function subscribePixelRatio(listener: () => void): () => void {
  let query: MediaQueryList | undefined;

  const watch = (): void => {
    query?.removeEventListener("change", change);
    query = globalThis.matchMedia(
      `(resolution: ${String(globalThis.devicePixelRatio)}dppx)`,
    );
    query.addEventListener("change", change);
  };
  const change = (): void => {
    watch();
    listener();
  };

  watch();

  return () => {
    query?.removeEventListener("change", change);
  };
}

/** Calls back when the motion preference changes. */
function subscribeReducedMotion(listener: () => void): () => void {
  const query = globalThis.matchMedia(REDUCED_MOTION_QUERY);

  query.addEventListener("change", listener);

  return () => {
    query.removeEventListener("change", listener);
  };
}

/** Calls back when the tab is hidden or shown. */
function subscribeVisibility(listener: () => void): () => void {
  document.addEventListener("visibilitychange", listener);

  return () => {
    document.removeEventListener("visibilitychange", listener);
  };
}

/** Starts, pauses or stops the turn; a canvas redrawn at another angle starts over. */
function turnCanvas(
  canvas: HTMLCanvasElement,
  phase: SkyfieldDriftPhase,
  {
    hidden,
    period,
    rotationDegrees,
  }: Readonly<{
    hidden: boolean;
    period: number | undefined;
    rotationDegrees: number;
  }>,
): void {
  advancePhase(phase, !hidden);

  if (rotationDegrees !== phase.rotationDegrees) {
    Object.assign(phase, {
      periodSeconds: undefined,
      rotationDegrees,
      turn: 0,
    });
  }

  if (period === undefined) {
    canvas.style.animation = "";
    phase.periodSeconds = undefined;

    return;
  }

  if (period !== phase.periodSeconds) {
    // Reading a box between the two makes the browser start it afresh.
    canvas.style.animation = "none";
    canvas.getBoundingClientRect();
    canvas.style.animation = `skyfield-drift ${String(period)}s linear ${String(-phase.turn * period || 0)}s infinite`;
    phase.periodSeconds = period;
  }

  canvas.style.animationPlayState = hidden ? "paused" : "running";
}
