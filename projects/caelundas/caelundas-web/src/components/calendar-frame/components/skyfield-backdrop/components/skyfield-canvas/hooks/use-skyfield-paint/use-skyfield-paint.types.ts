import type { SkyfieldShape } from "../use-skyfield-shapes/use-skyfield-shapes.types";
import type { SkyfieldFrame } from "../use-skyfield-view/use-skyfield-view.types";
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
export interface UseSkyfieldPaintProperties {
  /** The frame the shapes were projected on. */
  drawn: SkyfieldFrame;
  /** Rotate the element, which holds the whole turning disc. */
  drift: boolean;
  /** The window's frame, whose pole the canvas is placed on. */
  frame: SkyfieldFrame;
  /** Seconds the sky takes to turn once. */
  period: number;
  shapes: readonly SkyfieldShape[];
}

/** The canvas to mount. */
export interface UseSkyfieldPaintResult {
  canvasReference: ReferenceObject<HTMLCanvasElement | null>;
}
