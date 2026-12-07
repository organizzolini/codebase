import type { DisplayChoices } from "../../../components/page/calendar-display-menu/calendar-display-menu.types";
import type { UseCalendarDisplayResult } from "../../calendar/use-calendar-display/use-calendar-display.types";
import type { LayoutName } from "../../layout/use-layout-parameters/layout-names.types";
import type { SkySearchChange } from "../../skyfield/use-skyfield/hooks/use-skyfield-controls/skyfield-controls.types";
import type { ConstellationListing } from "../../skyfield/use-skyfield/skyfield.types";
import type { CascaderNode } from "@codebase/presentation";

// 🏷️ Types

/**
 * What the Display menu offers, ticks and writes.
 */
export interface UseCalendarDisplayMenuResult {
  /**
   * Writes a choice to the link: a switch flips, and one of several is set.
   */
  applyDisplayLeaf: (
    leaf: string,
    context: Readonly<{
      choices: DisplayChoices;
      handlers: UseCalendarDisplayResult["handlers"];
      onSkyChange: (change: SkySearchChange) => void;
    }>,
  ) => void;
  /**
   * The nested choices: each part of how the calendar looks, with its icon.
   */
  createDisplayItems: (
    choices: Readonly<{
      layout?: LayoutName;
      listing: readonly ConstellationListing[];
    }>,
  ) => CascaderNode[];
  /**
   * Names a choice of figures as the list offers it, or custom.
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
   * Whether a row can be picked: every one but the branches that group.
   */
  isDisplayChoice: (node: Readonly<CascaderNode>) => boolean;
  /**
   * What to tick in the list for the choices the link makes.
   */
  toDisplayValue: (choices: DisplayChoices) => string[];
}
