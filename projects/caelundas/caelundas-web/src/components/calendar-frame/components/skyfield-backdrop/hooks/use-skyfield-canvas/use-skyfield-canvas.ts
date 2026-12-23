import {
  useLayoutEffect,
  useRef as useReference,
  useSyncExternalStore,
} from "react";

import { REDUCED_MOTION_QUERY } from "../use-skyfield/skyfield.constants";

import { useSkyfieldPaint } from "./hooks/use-skyfield-paint/use-skyfield-paint";

import type {
  SkyfieldDriftPhase,
  UseSkyfieldCanvasProperties,
  UseSkyfieldCanvasResult,
} from "./use-skyfield-canvas.types";

// 🧩 Hook

/**
 * Paints the sky onto a canvas, and turns a drifting one with a CSS animation
 * rather than repainting it.
 */
export function useSkyfieldCanvas(
  properties: Readonly<UseSkyfieldCanvasProperties>,
): UseSkyfieldCanvasResult {
  const { drift, frame, scene, style } = properties;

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

  useSkyfieldPaint({
    canvasReference,
    drift,
    frame,
    hidden,
    scene,
    style,
  });

  // 🏗 Setup
  const period =
    drift && !reducedMotion ? scene.sky.siderealPeriodSeconds : undefined;

  const { rotationDegrees } = frame;

  // 💪 Handlers

  // ♻️ Lifecycle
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
  return { canvasRef: canvasReference };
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

/** Whether the user prefers reduced motion. */
function readReducedMotion(): boolean {
  return globalThis.matchMedia(REDUCED_MOTION_QUERY).matches;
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
