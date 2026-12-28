import {
  layoutNameSchema,
  TIMELINE_SCALES,
} from "../../../../../query-bar/hooks/use-layout-parameters/layout-names.constants";
import { getDefaultLayout } from "../../../../../query-bar/hooks/use-layout-parameters/layout-names.utilities";

import { EVENT_CALENDAR_VIEWS } from "./use-layout-names.constants";

import type {
  GridLayoutName,
  LayoutName,
  LayoutPick,
  TimelineScale,
} from "../../../../../query-bar/hooks/use-layout-parameters/layout-names.types";
import type { UseLayoutNamesResult } from "./use-layout-names.types";
import type { CalendarView } from "@codebase/presentation";

// 🧩 Hook

/**
 * Gives the layout a value names, the one to show when the link names none, and the event calendar's view for a grid layout.
 */
export function useLayoutNames(): UseLayoutNamesResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    getDefaultLayout,
    readLayoutOption,
    toEventCalendarView,
    toLayoutOptionSlug,
  };
}

// 🔏 Private Functions

/**
 * What a row of the Layout menu shows: a layout, the timeline at a scale.
 */
function readLayoutOption(slug: string): LayoutPick {
  for (const scale of TIMELINE_SCALES) {
    if (slug === toLayoutOptionSlug("timeline", scale)) {
      return { layout: "timeline", scale };
    }
  }

  return { layout: layoutNameSchema.safeParse(slug).data };
}

/**
 * The calendar's view for one of the app's; the table, timeline and metric layouts have none.
 */
function toEventCalendarView(view: GridLayoutName): CalendarView {
  return EVENT_CALENDAR_VIEWS[view];
}

/**
 * The row of the Layout menu ticked for a layout, the timeline's by its scale.
 */
function toLayoutOptionSlug(layout: LayoutName, scale: TimelineScale): string {
  return layout === "timeline" ? `timeline-${scale}` : layout;
}
