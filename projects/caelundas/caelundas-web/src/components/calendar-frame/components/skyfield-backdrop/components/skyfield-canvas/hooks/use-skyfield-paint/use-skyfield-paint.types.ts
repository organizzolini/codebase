import type { SkyfieldShape } from "../use-skyfield-shapes/use-skyfield-shapes.types";
import type {
  ScreenPoint,
  SkyfieldFrame,
  Viewport,
} from "../use-skyfield-view/use-skyfield-view.types";
import type { RefObject as ReferenceObject } from "react";

// 🏷️ Types

/** Where the turning sky had got to. */
export interface SkyfieldDriftPhase {
  markMs: number;
  periodSeconds: number | undefined;
  /** Frame angle the turn was made from. */
  rotationDegrees: number;
  /** Fraction of a turn made. */
  turn: number;
}

/** How far a drifting sky is turned, and how long one painting lasts. */
export interface SkyfieldDriftSpan {
  /** Degrees the element turns before the next painting. */
  degrees: number;
  /** Pixels past each edge of the window that the turn uncovers. */
  margin: number;
}

/** The canvas's size, and how its shapes are turned onto it. */
export interface SkyfieldPlacement extends Viewport {
  turn?: SkyfieldTurn;
}

/** A turn of the shapes about the pole. */
export interface SkyfieldTurn {
  /** Degrees clockwise on screen. */
  degrees: number;
  /** The pole where the shapes were projected. */
  from: ScreenPoint;
  /** The pole on the canvas. */
  to: ScreenPoint;
}

/** What the canvas draws, and whether it turns. */
export interface UseSkyfieldPaintProperties {
  /** The frame the shapes were projected on. */
  drawn: SkyfieldFrame;
  /** Turn the sky about the pole. */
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
