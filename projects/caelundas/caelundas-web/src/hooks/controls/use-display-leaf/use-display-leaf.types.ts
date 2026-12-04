import type { DisplayChoices } from "../../../components/calendar-controls/calendar-display-menu/calendar-display-menu.types";
import type { UseCalendarDisplayResult } from "../../calendar/use-calendar-display/use-calendar-display.types";
import type { SkySearchChange } from "../../calendar/use-night-sky/hooks/use-night-sky-controls/night-sky-controls.types";

// 🏷️ Types

/**
 * Writes a pick from the Display menu.
 */
export interface UseDisplayLeafResult {
  /**
   * Writes a choice to the link: a switch flips, and one of several is set, so clearing the one set changes nothing.
   */
  applyDisplayLeaf: (
    leaf: string,
    context: Readonly<{
      choices: DisplayChoices;
      handlers: UseCalendarDisplayResult["handlers"];
      onSkyChange: (change: SkySearchChange) => void;
    }>,
  ) => void;
  // TODO: Declare what the hook returns.
}
