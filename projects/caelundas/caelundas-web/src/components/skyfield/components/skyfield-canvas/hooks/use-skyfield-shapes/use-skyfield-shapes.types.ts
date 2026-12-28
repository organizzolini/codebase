import type { SkyfieldOptions } from "../../../../hooks/use-skyfield/use-skyfield.types";
import type { UseSkyfieldMarksResult } from "../use-skyfield-marks/use-skyfield-marks.types";
import type { UseSkyfieldProjectionResult } from "../use-skyfield-view/hooks/use-skyfield-projection/use-skyfield-projection.types";
import type {
  ScreenPoint,
  SkyfieldView,
} from "../use-skyfield-view/use-skyfield-view.types";

// 🏷️ Types

/**
 * What the grid's lines are stroked with.
 */
export type GridStrokes = Pick<
  UseSkyfieldMarksResult,
  "computeStrokeScale" | "scaleStroke" | "shapeCurves"
>;

/** A circle, part of one, or with a second radius an ellipse. */
export interface SkyfieldArc {
  counter?: boolean | undefined;
  end?: number | undefined;
  /** Moves to angle 0 first, as a star dot is traced. */
  moved?: boolean;
  radius: number;
  /** Horizontal radius of an ellipse. */
  radiusX?: number | undefined;
  start?: number | undefined;
  x: number;
  y: number;
}

/** A rectangle on the screen. */
export interface SkyfieldBox {
  bottom: number;
  left: number;
  right: number;
  top: number;
}

/** One color's circles, each as x, y and radius. */
export interface SkyfieldDots {
  circles: readonly number[];
  color: string;
  kind: "dots";
}

/** One color and opacity. */
export interface SkyfieldFill {
  alpha: number;
  color: string;
}

/** A soft glow about each x, y and radius. */
export interface SkyfieldGlows {
  circles: readonly number[];
  kind: "glows";
}

/** A clickable label and where it is drawn. */
export interface SkyfieldLabelBox {
  box: SkyfieldBox;
  key: string;
}

/** Upright icons and words placed about a point. */
export interface SkyfieldMark {
  /** Opacity of the icons and words. */
  alpha: number;
  icons: readonly SkyfieldMarkIcon[];
  /** Names a mark a click can land on. */
  key?: string | undefined;
  kind: "mark";
  point: ScreenPoint;
  /** Half the size of a shape the box holds. */
  reach?: number | undefined;
  scale: number;
  texts: readonly SkyfieldMarkText[];
}

/** A glyph icon tinted one color. */
export interface SkyfieldMarkIcon {
  color: string;
  size: number;
  url: string;
  x: number;
  y: number;
}

/** A run of words on a baseline. */
export interface SkyfieldMarkText {
  align: "center" | "left";
  color: string;
  font: string;
  /** Outlines the words against the sky. */
  halo?: boolean | undefined;
  letterSpacing?: string | undefined;
  /** Font size in pixels. */
  size: number;
  text: string;
  x: number;
  y: number;
}

/** One path, filled, stroked or both. */
export interface SkyfieldPath {
  arcs?: readonly SkyfieldArc[] | undefined;
  closed?: boolean | undefined;
  fill?: SkyfieldFill | undefined;
  /** A color fading out to the first arc's radius. */
  glow?: string | undefined;
  kind: "path";
  /** Where a path upright on screen is placed; others are screen points. */
  origin?: ScreenPoint | undefined;
  runs?: readonly (readonly ScreenPoint[])[] | undefined;
  /** Scale of a path placed at an origin. */
  scale?: number | undefined;
  stroke?: SkyfieldStroke | undefined;
}

/** One thing to paint. */
export type SkyfieldShape =
  | SkyfieldDots
  | SkyfieldGlows
  | SkyfieldMark
  | SkyfieldPath;

/** How one kind of line is stroked. */
export interface SkyfieldStroke {
  alpha: number;
  cap?: CanvasLineCap | undefined;
  color: string;
  dash?: readonly number[] | undefined;
  join?: CanvasLineJoin | undefined;
  /** Keeps the width and dash in screen pixels on a scaled path. */
  screen?: boolean | undefined;
  width: number;
}

/**
 * What tells which stars show.
 */
export type StarCanvas = Pick<UseSkyfieldProjectionResult, "isOnCanvas">;

/** What the sky's shapes are made from. */
export interface UseSkyfieldShapesProperties {
  bodyShapes: readonly SkyfieldShape[];
  highlight: string | undefined;
  options: SkyfieldOptions;
  view: SkyfieldView;
  wheelShapes: readonly SkyfieldShape[];
}

/** Everything to paint, bottom first. */
export interface UseSkyfieldShapesResult {
  shapes: readonly SkyfieldShape[];
}
