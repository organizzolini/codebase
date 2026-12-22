import type {
  CalendarEventRecord,
  LoadedGroup,
} from "../../../../../calendar-frame/events-api.types";
import type { DayGroupsView } from "../../layout-calendar.types";

// 🏷️ Types

/**
 * What one place, a cell or column, draws of loaded groups.
 */
export interface PlacedGroupsView extends Pick<
  DayGroupsView,
  "colorOf" | "colors" | "expanded" | "failed"
> {
  /** How many of a group's events the place draws. */
  countOf: (group: LoadedGroup) => number;
  /** Whether a group's read event belongs in the place. */
  holds: (event: CalendarEventRecord, group: LoadedGroup) => boolean;
  /** Where the groups open on their own, as `toPlace` names it. */
  place: string;
}
