import type { DisplayChoices } from "../../../components/calendar-controls/calendar-display-menu/calendar-display-menu.types";
import type { CascaderNode } from "@codebase/presentation";

// 🏷️ Types

/**
 * What the Display menu ticks, and how a click on it is read.
 */
export interface UseDisplayValueResult {
  /**
   * Names a choice of figures as the list offers it, or custom when it is none of them.
   */
  describeConstellations: (words: readonly string[]) => string;
  /**
   * The one choice a click added to or took from what was ticked.
   */
  findToggledLeaf: (
    previous: readonly string[],
    next: readonly string[],
  ) => string | undefined;
  /**
   * Whether a row can be picked: every one but the branches that only group.
   */
  isDisplayChoice: (node: Readonly<CascaderNode>) => boolean;
  /**
   * What to tick in the list for the choices the link makes.
   */
  toDisplayValue: (choices: DisplayChoices) => string[];
  // TODO: Declare what the hook returns.
}
