import type { SortDirection } from "../../../graphql/generated/operations";
import type { LucideIcon } from "lucide-react";

// 🏷️ Types

/**
 * A sorted chip's direction: its arrow, button label and where Reverse turns.
 */
export interface StripChipDirection {
  /**
   * The chip button's accessible name.
   */
  ariaLabel: string;
  /**
   * The arrow icon the chip draws.
   */
  Arrow: LucideIcon;
  /**
   * The direction in words.
   */
  name: string;
  /**
   * The direction Reverse turns to.
   */
  reverseTo: SortDirection;
}

/**
 * The chip's direction, or none for a chip that is not sorted.
 */
export type UseStripChipResult = StripChipDirection | undefined;
