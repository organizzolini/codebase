import type { ColorLegendEntry } from "../../../../../../../components/calendar-display/events-calendar/components/calendar-color-schemes/calendar-color-schemes.types";
import type { EventGroupField } from "../../../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { UseGroupNamesResult } from "../../../../../../query/use-event-groups/hooks/use-group-names/use-group-names.types";
import type { UseColorPickResult } from "../../../use-color-pick/use-color-pick.types";

// 🏷️ Types

/**
 * What useColorLegend needs from the hooks beside it.
 */
export interface UseColorLegendProperties {
  formatDerivedKey: UseGroupNamesResult["formatDerivedKey"];
  pickColor: UseColorPickResult["pickColor"];
}

/**
 * Picks palette colors and lists the legend of a derived field.
 */
export interface UseColorLegendResult {
  listValues: (field: EventGroupField) => ColorLegendEntry[];
  // TODO: Declare what the hook returns.
}
