import { TOTAL_DURATION_NAME } from "../calendar-frame/events-api.constants";
import { DEFAULT_PAGE_SIZE } from "../layouts/components/layout-sections/calendar-reads.constants";
import {
  BASE_COLUMNS,
  DEFAULT_COLUMN_IDS,
} from "../layouts/components/layout-sections/components/layout-database-table/layout-database-table.constants";

import type {
  EventSelectionInput,
  FacetsGrouping,
} from "../calendar-frame/events-api.types";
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

/** The grouping a link naming none stands for: each default field, a facet of its own. */
export function defaultGroup(
  fields: readonly EventGroupField[],
): FacetsGrouping {
  const facets: string[] = [];

  // A loop rather than filter callbacks keeps the call stacks shallow.
  for (const { id, isDefault, menus } of fields) {
    if (isDefault === true && menus.isGroupable) facets.push(id);
  }

  return { facets };
}

/** The table's page and size a link naming neither stands for. */
export function defaultPage(): { page: number; size: number } {
  return { page: 1, size: DEFAULT_PAGE_SIZE };
}

/** The ids of the columns the table shows: the link's, else the defaults. */
export function getSelectedColumnIds(
  columns: readonly string[] | undefined,
): readonly string[] {
  return columns === undefined || columns.length === 0
    ? DEFAULT_COLUMN_IDS
    : columns;
}

/** Whether a grouping is the default's facets, with every heading. */
export function isDefaultGroup(
  { facets }: FacetsGrouping,
  standard: FacetsGrouping,
): boolean {
  return JSON.stringify(facets) === JSON.stringify(standard.facets);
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

/** The table's selection: the columns shown and, unless colors read every attribute, the values of the attribute columns shown. */
export function toEventSelectInput(
  columns: readonly string[] | undefined,
  isColored: boolean,
): EventSelectionInput {
  const selected = getSelectedColumnIds(columns);
  const baseIds = new Set<string>(BASE_COLUMNS.map((column) => column.id));
  const chosen = selected.filter((id) => baseIds.has(id));

  return isColored
    ? { columns: chosen }
    : {
        attributes: selected.filter((id) => !baseIds.has(id)),
        columns: chosen,
      };
}

// 🔏 Private Functions
