import {
  useLayoutEffect,
  useRef as useReference,
  useSyncExternalStore,
} from "react";

import { useSkyfieldIcons } from "./hooks/use-skyfield-icons/use-skyfield-icons";
import { useSkyfieldPainter } from "./hooks/use-skyfield-painter/use-skyfield-painter";

import type {
  UseSkyfieldPaintProperties,
  UseSkyfieldPaintResult,
} from "./use-skyfield-paint.types";

// 🧩 Hook

/**
 * Paints the shapes onto a canvas, again when they, the screen or an icon they wait for changes.
 */
export function useSkyfieldPaint(
  properties: Readonly<UseSkyfieldPaintProperties>,
): UseSkyfieldPaintResult {
  const { frame, shapes } = properties;

  // 🪝 Hooks
  const { readSkyfieldIconLoads, subscribeSkyfieldIcons } = useSkyfieldIcons();
  const { paintSkyfieldCanvas } = useSkyfieldPainter();
  const canvasReference = useReference<HTMLCanvasElement | null>(null);

  // A window moved to another screen changes this alone.
  const pixelRatio = useSyncExternalStore(subscribePixelRatio, readPixelRatio);

  // Re-read on subscribing, so a load after the first paint is still seen.
  const iconsLoaded = useSyncExternalStore(
    subscribeSkyfieldIcons,
    readSkyfieldIconLoads,
  );

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle
  useLayoutEffect(() => {
    if (canvasReference.current) {
      paintSkyfieldCanvas(canvasReference.current, shapes, frame);
    }
  }, [frame, iconsLoaded, paintSkyfieldCanvas, pixelRatio, shapes]);

  // 🎁 Result
  return { canvasReference };
}

// 🔏 Private Functions

/** How many device pixels a CSS pixel takes. */
function readPixelRatio(): number {
  return globalThis.devicePixelRatio;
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
