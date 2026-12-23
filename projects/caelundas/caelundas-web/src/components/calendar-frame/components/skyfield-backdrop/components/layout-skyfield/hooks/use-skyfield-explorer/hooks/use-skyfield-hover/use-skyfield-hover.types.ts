import type { SkyfieldTarget } from "../../../../../../hooks/use-skyfield-target/use-skyfield-target.types";
import type { SkyfieldHoverTarget } from "../../use-skyfield-explorer.types";
import type { UseSkyfieldHitIndexResult } from "../use-skyfield-hit-index/use-skyfield-hit-index.types";

// 🏷️ Types

/** Something in reach of the pointer. */
export interface SkyfieldCandidate<Found> {
  distance: number;
  found: Found;
}

/** What a hover card shows, before it is placed. */
export type SkyfieldCard = Omit<SkyfieldHoverTarget, "x" | "y">;

/** Settings controlling which hover cards are enabled. */
export interface UseSkyfieldHoverParameters {
  constellationCards: boolean;
  /** Reads the drawn sky under a screen point. */
  readHit: UseSkyfieldHitIndexResult["readHit"];
  starCards: boolean;
}

/** Hover target state and pointer-hit helpers for the interactive skyfield. */
export interface UseSkyfieldHoverResult {
  clearHover: () => void;
  hovered: SkyfieldHoverTarget | undefined;
  /** What a click at a screen point would focus. */
  readTarget: (x: number, y: number) => SkyfieldTarget | undefined;
  updateHover: (x: number, y: number) => void;
}
