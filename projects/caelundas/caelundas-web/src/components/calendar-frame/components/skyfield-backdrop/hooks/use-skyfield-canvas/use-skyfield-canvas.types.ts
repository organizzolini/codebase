import type {
  SkyfieldScene,
  SkyfieldStyle,
} from "./hooks/use-skyfield-paint/use-skyfield-paint.types";
import type { SkyfieldFrame } from "./skyfield-projection.types";
import type { RefObject as ReferenceObject } from "react";

// 🏷️ Types

/** Where the turning sky's animation had got to. */
export interface SkyfieldDriftPhase {
  markMs: number;
  periodSeconds: number | undefined;
  /** Angle the turning canvas was drawn at. */
  rotationDegrees: number;
  running: boolean;
  /** Fraction of a turn made. */
  turn: number;
}

/** What the canvas draws, and whether it turns. */
export interface UseSkyfieldCanvasProperties {
  /** Draw the whole turning disc once and rotate the element. */
  drift: boolean;
  frame: SkyfieldFrame;
  scene: SkyfieldScene;
  style: SkyfieldStyle;
}

/** The canvas to mount. */
export interface UseSkyfieldCanvasResult {
  canvasRef: ReferenceObject<HTMLCanvasElement | null>;
}
