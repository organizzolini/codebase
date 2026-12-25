import { useNavigate, useSearch } from "@tanstack/react-router";

import {
  fitScale,
  periodDates,
} from "../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";
import { useMetricCatalog } from "../../../../../layouts/components/layout-database-metrics/hooks/use-metric-catalog/use-metric-catalog";
import { dropMetricSorts } from "../../../../../layouts/components/layout-database-metrics/hooks/use-metric-catalog/use-metric-catalog.utilities";
import { toLayoutViewSearch } from "../../../../../skyfield/hooks/use-skyfield-target/skyfield-target.utilities";
import { toAllDayDisplay } from "../../../../query-string.utilities";
import { toOfferedGrouping } from "../../../use-group-query/event-group-layouts.utilities";
import {
  isMetricLayout,
  readOpeningLayout,
} from "../../layout-names.utilities";
import {
  readDates,
  readLinkDays,
  snapLinkDays,
  toDatesSearch,
} from "../use-layout/date-rules.utilities";

import type { MetricCatalog } from "../../../../../layouts/components/layout-database-metrics/layout-database-metrics.types";
import type { LayoutName } from "../../layout-names.types";
import type { LinkDays } from "../use-layout/use-layout.types";
import type { CalendarSearch, QueryParameters } from "./calendar-search.types";
import type {
  LayoutQueryChange,
  LayoutQueryValue,
  UseLayoutQueryResult,
} from "./use-layout-query.types";

// 🧩 Hook

/**
 * Reads the link's layout keys, shared structurally so a change to the sky alone does not render the page again, and writes their changes.
 */
export function useLayoutQuery(): UseLayoutQueryResult {
  // 🪝 Hooks
  const navigate = useNavigate({ from: "/" });
  const { catalog } = useMetricCatalog();
  const value = useSearch({
    from: "/",
    select: ({ display, filter, layout }) =>
      toLayoutValue({ display, filter, layout }),
    structuralSharing: true,
  });

  // 🏗 Setup

  // 💪 Handlers
  const onChange = (edit: LayoutQueryChange, replace = false): void => {
    const { dates, day, ...change } = edit;

    void navigate({
      replace,
      search: (previous) => ({
        ...toDaysSearch(previous, { dates, day, layout: change.layout }),
        // A layout opens with its all-day rows as they come.
        ...("layout" in change
          ? { display: toAllDayDisplay(previous.display, "grouped") }
          : {}),
        // And without what it cannot draw: periods and metric sorts.
        ...(change.layout === undefined
          ? {}
          : toLayoutDrawing(previous, change.layout, catalog)),
        ...("layout" in change &&
          toLayoutViewSearch(previous.layout, change.layout)),
        ...change,
      }),
    });
  };
  // ♻️ Lifecycle

  // 🎁 Result
  return {
    onChange,
    value,
  };
}

// 🔏 Private Functions

/**
 * The link showing the days asked for or the period of a day, else its own snapped to a new layout.
 */
function toDaysSearch(
  previous: CalendarSearch,
  change: Readonly<{
    dates: LinkDays | undefined;
    day: string | undefined;
    layout: LayoutName | undefined;
  }>,
): CalendarSearch {
  const { dates, day, layout } = change;
  const linked = readLinkDays(previous.filter);

  if (dates !== undefined) return toDatesSearch(previous, dates);

  if (day !== undefined) return toPeriodSearch(previous, day, layout);

  if (linked === undefined || layout === undefined) return previous;

  const snapped = snapLinkDays(layout, linked);

  return snapped.join(",") === linked.join(",")
    ? previous
    : toDatesSearch(previous, snapped);
}

/** The list, else none for an empty one. */
function toKept<TList extends readonly unknown[]>(
  list: TList,
): TList | undefined {
  return list.length === 0 ? undefined : list;
}

/** The link's grouping and sort as a layout can draw them, none when nothing is left. */
function toLayoutDrawing(
  { group, sort }: Readonly<CalendarSearch>,
  layout: LayoutName,
  catalog: Readonly<MetricCatalog>,
): Pick<QueryParameters, "group" | "sort"> {
  // A key the link never named is not written.
  return {
    ...(group && { group: toKept(toOfferedGrouping(group, layout)) }),
    ...(sort && {
      sort: toKept(
        isMetricLayout(layout) ? sort : dropMetricSorts(catalog, sort),
      ),
    }),
  };
}

/**
 * The layout keys a parsed link names, none being absent rather than undefined.
 */
function toLayoutValue(parameters: LayoutQueryValue): LayoutQueryValue {
  return {
    ...(parameters.filter === undefined ? {} : { filter: parameters.filter }),
    ...(parameters.layout === undefined ? {} : { layout: parameters.layout }),
    ...(parameters.display === undefined
      ? {}
      : { display: parameters.display }),
  };
}

/** The link showing the period of a day that the layout, else the one shown, takes. */
function toPeriodSearch(
  previous: CalendarSearch,
  day: string,
  layout: LayoutName | undefined,
): CalendarSearch {
  const shown = layout ?? readOpeningLayout(previous.layout);
  const linked = readDates(previous.filter);
  const scale = linked === undefined ? undefined : fitScale(linked);

  return toDatesSearch(
    previous,
    periodDates(shown ?? "calendar-month", day, scale),
  );
}
