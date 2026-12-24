import {
  useLayoutEffect,
  useReducer,
  useRef as useReference,
  useSyncExternalStore,
} from "react";

import { REDUCED_MOTION_QUERY } from "../../../../hooks/use-skyfield/skyfield.constants";

import {
  readSkyfieldIconLoads,
  subscribeSkyfieldIcons,
} from "./skyfield-icon.utilities";
import {
  computeDriftSpan,
  paintSkyfieldCanvas,
} from "./skyfield-paint.utilities";

import type {
  SkyfieldDriftPhase,
  UseSkyfieldPaintProperties,
  UseSkyfieldPaintResult,
} from "./use-skyfield-paint.types";

// 🧩 Hook

/**
 * Paints the shapes onto a canvas. A drifting one is painted with a margin,
 * turned through it by the browser, then painted again.
 */
export function useSkyfieldPaint(
  properties: Readonly<UseSkyfieldPaintProperties>,
): UseSkyfieldPaintResult {
  const { drawn, drift, frame, period: siderealPeriod, shapes } = properties;

  // 🪝 Hooks
  const canvasReference = useReference<HTMLCanvasElement | null>(null);
  const animationReference = useReference<Animation | null>(null);
  const phaseReference = useReference<SkyfieldDriftPhase>({
    markMs: 0,
    periodSeconds: undefined,
    rotationDegrees: 0,
    turn: 0,
  });
  const [spans, endSpan] = useReducer(countSpan, 0);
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
  // The period is negative with the pole below the window's middle.
  const period =
    drift && !reducedMotion && siderealPeriod > 0 ? siderealPeriod : undefined;

  // 💪 Handlers

  // ♻️ Lifecycle
  useLayoutEffect(() => {
    const canvas = canvasReference.current;
    const turn = advancePhase(phaseReference.current, {
      period: hidden ? undefined : period,
      rotationDegrees: frame.rotationDegrees,
    });

    if (canvas === null || hidden) {
      animationReference.current?.pause();

      return;
    }

    const span =
      period === undefined
        ? { degrees: 0, margin: 0 }
        : computeDriftSpan(frame.viewport, drawn.viewport.width / 2);
    const pole = {
      x: frame.pole.x + span.margin,
      y: frame.pole.y + span.margin,
    };

    // The old turn is dropped and the new painting made in one frame.
    animationReference.current?.cancel();
    paintSkyfieldCanvas(canvas, shapes, {
      height: frame.viewport.height + 2 * span.margin,
      // Painted mid-turn; a still sky is painted as it was projected.
      turn: {
        degrees: -(turn * 360 + span.degrees / 2),
        from: drawn.pole,
        to: pole,
      },
      width: frame.viewport.width + 2 * span.margin,
    });
    // A canvas wider than its container must not be shrunk to fit it.
    canvas.style.setProperty("max-width", "none");
    Object.assign(canvas.style, {
      left: `${String(-span.margin)}px`,
      position: "absolute",
      top: `${String(-span.margin)}px`,
      transformOrigin: [`${String(pole.x)}px`, `${String(pole.y)}px`].join(" "),
    });
    animationReference.current = turnElement(canvas, span.degrees, period);
    animationReference.current?.addEventListener("finish", endSpan);
  }, [drawn, frame, hidden, iconsLoaded, period, pixelRatio, shapes, spans]);

  useLayoutEffect(
    () => () => {
      animationReference.current?.cancel();
    },
    [],
  );

  // 🎁 Result
  return { canvasReference };
}

// 🔏 Private Functions

/**
 * The fraction of a turn to show, none while not turning. A frame at another
 * angle already holds what was made, so starts again.
 */
function advancePhase(
  phase: SkyfieldDriftPhase,
  {
    period,
    rotationDegrees,
  }: Readonly<{ period: number | undefined; rotationDegrees: number }>,
): number {
  const now = performance.now();

  if (rotationDegrees !== phase.rotationDegrees) {
    phase.turn = 0;
    phase.rotationDegrees = rotationDegrees;
  } else if (phase.periodSeconds !== undefined) {
    phase.turn =
      (phase.turn + (now - phase.markMs) / 1000 / phase.periodSeconds) % 1;
  }

  phase.markMs = now;
  phase.periodSeconds = period;

  return period === undefined ? 0 : phase.turn;
}

/** Counts the spans turned through, so each end paints the next. */
function countSpan(count: number): number {
  return count + 1;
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

/** Turns the element through a span, if the sky is turning. */
function turnElement(
  canvas: HTMLCanvasElement,
  degrees: number,
  period: number | undefined,
): Animation | null {
  if (period === undefined) {
    return null;
  }

  return canvas.animate(
    [
      { rotate: `${String(degrees / 2)}deg` },
      { rotate: `${String(-degrees / 2)}deg` },
    ],
    { duration: (degrees / 360) * period * 1000, fill: "forwards" },
  );
}
