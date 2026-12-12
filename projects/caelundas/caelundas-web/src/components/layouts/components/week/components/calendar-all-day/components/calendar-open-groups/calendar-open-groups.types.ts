import type { CalendarEventGroup } from "../../hooks/use-calendar-groups/calendar-groups.types";

// 🏷️ Types

// 🔖 Type

/**
 * The groups nested in a group, and their level.
 */
export interface SubGroups {
  groups: CalendarEventGroup[];
  level: number;
}
