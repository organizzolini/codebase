import { Calendar, Database } from "lucide-react";

import type { UseLayoutGroup } from "./use-layout-strip.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** What the layout search asks for. */
export const LAYOUT_PLACEHOLDER = "Search layouts...";

/**
 * The layouts nested in a group: Calendar's grids and the Database's views.
 */
export const LAYOUT_GROUPS: readonly UseLayoutGroup[] = [
  {
    description: "Days in a grid or by the hour.",
    icon: Calendar,
    label: "Calendar",
    layouts: ["calendar-month", "calendar-week", "calendar-day"],
    value: "group:calendar",
  },
  {
    description: "The events as rows, charts or totals.",
    icon: Database,
    label: "Database",
    layouts: ["table", "charts", "totals"],
    value: "group:database",
  },
];
