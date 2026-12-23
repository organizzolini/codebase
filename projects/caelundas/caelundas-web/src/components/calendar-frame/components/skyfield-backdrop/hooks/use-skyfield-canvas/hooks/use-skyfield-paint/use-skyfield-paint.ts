import { useLayoutEffect } from "react";

import { useSkyfieldBodies } from "./hooks/use-skyfield-bodies/use-skyfield-bodies";
import { useSkyfieldMarks } from "./hooks/use-skyfield-marks/use-skyfield-marks";
import { useSkyfieldStrokes } from "./hooks/use-skyfield-strokes/use-skyfield-strokes";
import { paintSkyfieldCanvas } from "./skyfield-paint.utilities";

import type { SkyfieldFrame } from "../../skyfield-projection.types";
import type {
  UseSkyfieldPaintProperties,
  UseSkyfieldPaintResult,
} from "./use-skyfield-paint.types";

// 🧩 Hook

/** Repaints the canvas when the frame, scene, style or an icon changes. */
export function useSkyfieldPaint(
  properties: Readonly<UseSkyfieldPaintProperties>,
): UseSkyfieldPaintResult {
  const { canvasReference, drift, frame, hidden, scene, style } = properties;

  // 🪝 Hooks
  const { iconsLoaded } = useSkyfieldMarks();

  useSkyfieldStrokes(scene.sky.stars);
  useSkyfieldBodies(scene);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle
  useLayoutEffect(() => {
    const canvas = canvasReference.current;

    if (canvas === null || hidden) {
      return;
    }

    const drawn = drift ? toDiscFrame(frame) : frame;

    paintSkyfieldCanvas(canvas, { frame: drawn, scene, style });
    // A drifting disc is centred on the pole, which it turns about.
    canvas.style.position = "absolute";
    canvas.style.left = `${String(drift ? frame.pole.x - drawn.pole.x : 0)}px`;
    canvas.style.top = `${String(drift ? frame.pole.y - drawn.pole.y : 0)}px`;
    // A canvas wider than its container must not be shrunk to fit it.
    canvas.style.setProperty("max-width", "none");
  }, [canvasReference, drift, frame, hidden, iconsLoaded, scene, style]);

  // 🎁 Result
  return { iconsLoaded };
}

// 🔏 Private Functions

/** The square about the pole that reaches the window's farthest corner. */
function toDiscFrame(frame: SkyfieldFrame): SkyfieldFrame {
  const { pole, viewport } = frame;
  const reach = Math.ceil(
    Math.hypot(
      Math.max(pole.x, viewport.width - pole.x),
      Math.max(pole.y, viewport.height - pole.y),
    ),
  );
  const middle = { x: reach, y: reach };

  return {
    ...frame,
    center: middle,
    pole: middle,
    viewport: { height: 2 * reach, width: 2 * reach },
  };
}
