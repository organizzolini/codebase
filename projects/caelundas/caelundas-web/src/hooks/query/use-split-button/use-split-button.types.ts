import type { SplitLevel } from "../../../components/calendar-query/branch-split-button/branch-split-button.types";
import type { MouseEvent, PointerEvent } from "react";

// 🏷️ Types

/**
 * Labels and presses a branch's split button.
 */
export interface UseSplitButtonResult {
  /**
   * Keeps a press from reaching the row beneath the button.
   */
  keepPress: (event: MouseEvent | PointerEvent) => void;
  /**
   * Keeps a press to the button alone, and the focus.
   */
  swallowPress: (event: MouseEvent) => void;
  /**
   * What the button says and its tooltip.
   */
  toSplitLabel: (name: string, level: SplitLevel, total: number) => string;
  /**
   * What the button announces: pressed for all, mixed for some, else not.
   */
  toSplitPressed: (level: SplitLevel) => "mixed" | boolean;
  // TODO: Declare what the hook returns.
}
