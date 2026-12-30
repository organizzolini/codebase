import { useNavigate, useSearch } from "@tanstack/react-router";

import { useQueryCatalog } from "@codebase/presentation";

import {
  fitScale,
  framedDay,
  parseCalendarDate,
} from "../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";
import { useCalendarDays } from "../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days";
import { useMetricCatalog } from "../../../../../layouts/components/layout-database-metrics/hooks/use-metric-catalog/use-metric-catalog";
import { dropMetricSorts } from "../../../../../layouts/components/layout-database-metrics/hooks/use-metric-catalog/use-metric-catalog.utilities";
import { DEFAULT_PAGE_SIZE } from "../../../../../layouts/components/layout-sections/calendar-reads.constants";
import { useSkyfieldTargetLinks } from "../../../../../skyfield/hooks/use-skyfield-target/hooks/use-skyfield-target-links/use-skyfield-target-links";
import { isOfferedGroup } from "../../../use-group-query/event-group-layouts.utilities";
import {
  isMetricLayout,
  readOpeningLayout,
} from "../../layout-names.utilities";
import { useDisplayLink } from "../use-displaying/hooks/use-display-link/use-display-link";
import { readDates } from "../use-layout/date-rules.utilities";
import { useDateRules } from "../use-layout/hooks/use-date-rules/use-date-rules";

import type { LevelsGrouping } from "../../../../../calendar-frame/events-api.types";
import type { UseCalendarDaysResult } from "../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days.types";
import type { MetricCatalog } from "../../../../../layouts/components/layout-database-metrics/layout-database-metrics.types";
import type { LayoutName, TimelineScale } from "../../layout-names.types";
import type { UseDateRulesResult } from "../use-layout/hooks/use-date-rules/use-date-rules.types";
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
  const { toLayoutViewSearch } = useSkyfieldTargetLinks();
  const { toFirstPage } = useQueryCatalog();
  const { readLinkDays, toDatesSearch } = useDateRules();
  const { periodDates, snapLinkDays } = useCalendarDays();
  const { toAllDayDisplay } = useDisplayLink();
  const value = useSearch({
    from: "/",
    select: ({ display, filtering, layout }) =>
      toLayoutValue({ display, filtering, layout }),
    structuralSharing: true,
  });

  // 🏗 Setup

  // 💪 Handlers
  const onChange = (edit: LayoutQueryChange, replace = false): void => {
    const { dates, day, scale, ...change } = edit;

    void navigate({
      replace,
      search: (previous) => ({
        ...(scale === undefined || day !== undefined
          ? toDaysSearch(
              previous,
              { dates, day, layout: change.layout, scale },
              { periodDates, readLinkDays, snapLinkDays, toDatesSearch },
            )
          : toScaleSearch(previous, scale, { periodDates, toDatesSearch })),
        pagination: toFirstPage(previous.pagination, DEFAULT_PAGE_SIZE),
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
    scale: TimelineScale | undefined;
  }>,
  {
    periodDates,
    readLinkDays,
    snapLinkDays,
    toDatesSearch,
  }: Readonly<
    Pick<UseCalendarDaysResult, "periodDates" | "snapLinkDays"> &
      Pick<UseDateRulesResult, "readLinkDays" | "toDatesSearch">
  >,
): CalendarSearch {
  const { dates, day, layout, scale } = change;
  const linked = readLinkDays(previous.filtering?.rules);

  if (dates !== undefined) return toDatesSearch(previous, dates);

  if (day !== undefined) {
    return toPeriodSearch(previous, day, {
      layout,
      periodDates,
      scale,
      toDatesSearch,
    });
  }

  if (linked === undefined || layout === undefined) return previous;

  const snapped = snapLinkDays(layout, linked);

  return snapped.join(",") === linked.join(",")
    ? previous
    : toDatesSearch(previous, snapped);
}

/** The link's grouping and sort as a layout can draw them, none when nothing is left. */
function toLayoutDrawing(
  { grouping, sorting }: Readonly<CalendarSearch>,
  layout: LayoutName,
  catalog: Readonly<MetricCatalog>,
): Pick<QueryParameters, "grouping" | "sorting"> {
  const levels =
    sorting === undefined || isMetricLayout(layout)
      ? sorting?.levels
      : dropMetricSorts(catalog, sorting.levels);

  // A key the link never named is not written.
  return {
    ...(grouping && { grouping: toOfferedGrouping(grouping, layout) }),
    ...(levels && { sorting: levels.length === 0 ? undefined : { levels } }),
  };
}

/**
 * The layout keys a parsed link names, none being absent rather than undefined.
 */
function toLayoutValue(parameters: LayoutQueryValue): LayoutQueryValue {
  return {
    ...(parameters.filtering === undefined
      ? {}
      : { filtering: parameters.filtering }),
    ...(parameters.layout === undefined ? {} : { layout: parameters.layout }),
    ...(parameters.display === undefined
      ? {}
      : { display: parameters.display }),
  };
}

/** The grouping without the date groups a layout cannot draw; none when nothing is left. */
function toOfferedGrouping(
  { levels }: LevelsGrouping,
  layout: LayoutName,
): LevelsGrouping | undefined {
  const offered: string[] = [];

  // Loops rather than callbacks keep the call stacks shallow.
  for (const slug of levels) {
    if (isOfferedGroup(slug, layout)) offered.push(slug);
  }

  return offered.length === 0 ? undefined : { levels: offered };
}

/** The link showing the period of a day that the layout, else the one shown, takes; a timeline's at a scale, else at its own. */
function toPeriodSearch(
  previous: CalendarSearch,
  day: string,
  {
    layout,
    periodDates,
    scale,
    toDatesSearch,
  }: Readonly<
    Pick<UseCalendarDaysResult, "periodDates"> &
      Pick<UseDateRulesResult, "toDatesSearch"> & {
        layout: LayoutName | undefined;
        scale: TimelineScale | undefined;
      }
  >,
): CalendarSearch {
  const shown = layout ?? readOpeningLayout(previous.layout);
  const linked = readDates(previous.filtering?.rules);
  const shownScale = linked === undefined ? undefined : fitScale(linked);

  return toDatesSearch(
    previous,
    periodDates(shown ?? "calendar-month", day, scale ?? shownScale),
  );
}

/** The link showing the timeline's period around its days, or around today when it names none. */
function toScaleSearch(
  previous: CalendarSearch,
  scale: TimelineScale,
  {
    periodDates,
    toDatesSearch,
  }: Readonly<
    Pick<UseCalendarDaysResult, "periodDates"> &
      Pick<UseDateRulesResult, "toDatesSearch">
  >,
): CalendarSearch {
  const linked = readDates(previous.filtering?.rules);

  if (linked === undefined && scale !== "day") {
    return toDatesSearch(previous, [`this-${scale}`]);
  }

  const day =
    linked === undefined
      ? parseCalendarDate(undefined, new Date()).toISOString().slice(0, 10)
      : framedDay(linked);
  const dates = periodDates("timeline", day, scale);

  // Days already drawn are no edit, so a word stays.
  return dates.join(",") === linked?.join(",")
    ? previous
    : toDatesSearch(previous, dates);
}
