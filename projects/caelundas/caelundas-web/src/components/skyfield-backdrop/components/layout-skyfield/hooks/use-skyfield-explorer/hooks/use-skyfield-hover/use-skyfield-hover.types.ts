import type { SkyfieldBodyDetail } from "../../../../../../hooks/use-skyfield/skyfield.types";
import type { SkyfieldHoverTarget } from "../../use-skyfield-explorer.types";

// 🏷️ Types

/** Settings controlling which hover cards are enabled. */
export interface UseSkyfieldHoverParameters {
  constellationCards: boolean;
  starCards: boolean;
}

/** Hover target state and pointer-hit helpers for the interactive skyfield. */
export interface UseSkyfieldHoverResult {
  clearHover: () => void;
  findClickedBody: (x: number, y: number) => SkyfieldBodyDetail | undefined;
  hovered: SkyfieldHoverTarget | undefined;
  updateHover: (x: number, y: number) => void;
}
