import {
  DEFAULT_TIMELINE_SCALE,
  layoutNameSchema,
  SKYFIELD_PROJECTIONS,
  TIMELINE_SCALES,
} from "../../../../../query-bar/hooks/use-layout-parameters/layout-names.constants";
import { getDefaultLayout } from "../../../../../query-bar/hooks/use-layout-parameters/layout-names.utilities";
import { DEFAULT_OPTIONS } from "../../../../../skyfield/hooks/use-skyfield/skyfield.constants";

import { EVENT_CALENDAR_VIEWS } from "./use-layout-names.constants";

import type {
  GridLayoutName,
  LayoutName,
  LayoutPick,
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
 * What a row of the Layout menu shows: a layout, the timeline at a scale, the skyfield in a projection.
 */
function readLayoutOption(slug: string): LayoutPick {
  for (const scale of TIMELINE_SCALES) {
    if (slug === toLayoutOptionSlug({ layout: "timeline", scale })) {
      return { layout: "timeline", scale };
    }
  }

  for (const { name: projection } of SKYFIELD_PROJECTIONS) {
    if (slug === toLayoutOptionSlug({ layout: "skyfield", projection })) {
      return { layout: "skyfield", projection };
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
 * The row of the Layout menu ticked for a layout: the timeline's by its scale, the skyfield's by its projection.
 */
function toLayoutOptionSlug({
  layout,
  projection = DEFAULT_OPTIONS.projection,
  scale = DEFAULT_TIMELINE_SCALE,
}: LayoutPick & { layout: LayoutName }): string {
  if (layout === "timeline") return `timeline-${scale}`;

  return layout === "skyfield" ? `skyfield-${projection}` : layout;
}
