import type { SkyfieldShape } from "../use-skyfield-shapes/use-skyfield-shapes.types";
import type { SkyfieldFrame } from "../use-skyfield-view/use-skyfield-view.types";
import type { RefObject as ReferenceObject } from "react";

// 🏷️ Types

/** What the canvas draws. */
export interface UseSkyfieldPaintProperties {
  /** The frame the shapes were projected on. */
  frame: SkyfieldFrame;
  shapes: readonly SkyfieldShape[];
}

/** The canvas to mount. */
export interface UseSkyfieldPaintResult {
  canvasReference: ReferenceObject<HTMLCanvasElement | null>;
}
