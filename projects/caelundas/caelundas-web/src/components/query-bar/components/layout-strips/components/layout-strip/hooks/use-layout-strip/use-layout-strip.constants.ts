import { Calendar, ChartGantt, Database } from "lucide-react";

import type { UseLayoutGroup } from "./use-layout-strip.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** What the layout search asks for. */
export const LAYOUT_PLACEHOLDER = "Search layouts...";

/**
 * The layouts, nested: Calendar's grids, the Timeline's scales and the Database's views.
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
    description: "Events along a time axis, in rows by group.",
    icon: ChartGantt,
    label: "Timeline",
    scales: ["year", "month", "week", "day"],
    value: "group:timeline",
  },
  {
    description: "The events as rows, charts or totals.",
    icon: Database,
    label: "Database",
    layouts: ["table", "charts", "totals"],
    value: "group:database",
  },
];
