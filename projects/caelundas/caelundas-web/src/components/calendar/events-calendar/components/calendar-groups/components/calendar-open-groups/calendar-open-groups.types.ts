import type { CalendarEventGroup } from "../../calendar-groups.types";

// 🏷️ Types

// 🔖 Type

/**
 * The groups nested in a group, and their level.
 */
export interface SubGroups {
  groups: CalendarEventGroup[];
  level: number;
}
