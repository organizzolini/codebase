import type { SkyfieldTarget } from "../../../../../../hooks/use-skyfield-target/use-skyfield-target.types";
import type { SkyfieldHoverTarget } from "../../use-skyfield-explorer.types";

// 🏷️ Types

/** Something in reach of the pointer. */
export interface SkyfieldCandidate<Found> {
  distance: number;
  found: Found;
}

/** What a hover card shows, before it is placed. */
export type SkyfieldCard = Omit<SkyfieldHoverTarget, "x" | "y">;

/** The drawn node that wins a point, and the target it names. */
export interface SkyfieldClickHit {
  hit: SkyfieldSpinHit;
  node: SVGElement;
  target: SkyfieldTarget;
}

/** One kind of thing a click can land on. */
export interface SkyfieldClickRule {
  /** Its `skyfield.focus` value, unchecked. */
  focus: (node: SVGElement) => string;
  /** Screen pixels from the pointer. */
  measure: (node: SVGElement, hit: Readonly<SkyfieldSpinHit>) => number;
  /** How many screen pixels away still counts. */
  reach: (node: SVGElement, distance: number) => number;
  selector: string;
}

/** The pointer on screen and in the spinning sky's own coordinates. */
export interface SkyfieldSpinHit {
  localX: number;
  localY: number;
  matrix: DOMMatrix;
  screenScale: number;
  spinGroup: SVGGraphicsElement;
  x: number;
  y: number;
}

/** Settings controlling which hover cards are enabled. */
export interface UseSkyfieldHoverParameters {
  constellationCards: boolean;
  starCards: boolean;
}

/** Hover target state and pointer-hit helpers for the interactive skyfield. */
export interface UseSkyfieldHoverResult {
  clearHover: () => void;
  hovered: SkyfieldHoverTarget | undefined;
  updateHover: (x: number, y: number) => void;
}
