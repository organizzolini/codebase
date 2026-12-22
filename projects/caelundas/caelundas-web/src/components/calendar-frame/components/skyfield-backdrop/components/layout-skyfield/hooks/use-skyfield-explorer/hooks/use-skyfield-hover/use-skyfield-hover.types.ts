import type { SkyfieldTarget } from "../../../../../../hooks/use-skyfield-target/use-skyfield-target.types";
import type { SkyfieldHoverTarget } from "../../use-skyfield-explorer.types";

// 🏷️ Types

/** One kind of thing a click can land on. */
export interface SkyfieldClickRule {
  /** Its `skyfield.focus` value, unchecked. */
  focus: (node: SVGElement) => string;
  /** Screen pixels from the pointer. */
  measure: (node: SVGElement, hit: Readonly<SkyfieldSpinHit>) => number;
  /** How many screen pixels away still counts. */
  reach: (node: SVGElement) => number;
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
  findClickedTarget: (x: number, y: number) => SkyfieldTarget | undefined;
  hovered: SkyfieldHoverTarget | undefined;
  updateHover: (x: number, y: number) => void;
}
