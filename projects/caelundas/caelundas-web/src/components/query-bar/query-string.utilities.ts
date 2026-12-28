import { TOTAL_DURATION_NAME } from "../calendar-frame/events-api.constants";
import { DEFAULT_PAGE_SIZE } from "../layouts/components/layout-sections/calendar-reads.constants";

import type { LevelsGrouping } from "../calendar-frame/events-api.types";
import type { CalendarSymbols } from "../calendar-page/components/index-calendar/components/event-glyphs/calendar-symbols.types";
import type { AllDayMode } from "../layouts/components/layout-calendar/components/calendar-all-day/calendar-all-day.types";
import type { EventGroupField } from "./hooks/use-group-query/event-groups.types";
import type { CalendarSearch } from "./hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.types";
import type { DisplaySlug } from "./hooks/use-layout-parameters/use-layout-parameters.types";

// 🌎 Public Functions

/** The display a link naming none stands for. */
export function defaultDisplay(): DisplaySlug[] {
  return ["colors"];
}

/** The grouping a link naming none stands for: each default field, a level of its own. */
export function defaultGroup(
  fields: readonly EventGroupField[],
): LevelsGrouping {
  const levels: string[] = [];

  // A loop rather than filter callbacks keeps the call stacks shallow.
  for (const { id, isDefault, menus } of fields) {
    if (isDefault === true && menus.isGroupable) levels.push(id);
  }

  return { levels };
}

/** The table's page and size a link naming neither stands for. */
export function defaultPage(): { page: number; size: number } {
  return { page: 1, size: DEFAULT_PAGE_SIZE };
}

/** Whether a grouping is the default's levels, with every heading. */
export function isDefaultGroup(
  { levels }: LevelsGrouping,
  standard: LevelsGrouping,
): boolean {
  return JSON.stringify(levels) === JSON.stringify(standard.levels);
}

/** How the link says the page looks. */
export function readDisplay(
  display: readonly DisplaySlug[] = defaultDisplay(),
): {
  allDayMode: AllDayMode | undefined;
  colors: boolean;
  compare: boolean;
  symbols: CalendarSymbols;
} {
  const contracted = display.includes("all-day-contracted");

  return {
    allDayMode: contracted
      ? "contracted"
      : display.includes("all-day-expanded")
        ? "expanded"
        : undefined,
    colors: display.includes("colors"),
    compare: display.includes("compare"),
    symbols: display.includes("emojis") ? "emojis" : "glyphs",
  };
}

/** The link's columns and attributes, in order; none for the defaults. */
export function readSelectedColumns(
  selecting: CalendarSearch["selecting"],
): readonly string[] | undefined {
  return selecting?.attributes.length ? selecting.attributes : undefined;
}

/** The link's metrics by slug, in order; none for the defaults. */
export function readSelectedMetrics(
  selecting: CalendarSearch["selecting"],
): readonly string[] | undefined {
  const metrics = selecting?.metrics;

  if (metrics === undefined) return undefined;

  const slugs: string[] = [];

  // The API reads `duration` as the column, so the link names the metric in full.
  // A loop rather than a callback keeps the call stacks shallow.
  for (const name of metrics) {
    slugs.push(name === TOTAL_DURATION_NAME ? "duration" : name);
  }

  return slugs;
}

// 🔏 Private Functions
