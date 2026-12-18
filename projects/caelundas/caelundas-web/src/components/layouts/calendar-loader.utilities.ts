import { describeLoad } from "../layout-empty/calendar-emptiness.utilities";
import {
  CONSTANTS_CACHE,
  FACETS_CACHE,
} from "../layout-groups-provider/hooks/use-group-levels/events-api.constants";
import {
  describeDataset,
  findFacets,
  findViews,
  toView,
} from "../layout-groups-provider/hooks/use-group-levels/events-api.utilities";
import { planGroupTree } from "../layout-groups-provider/hooks/use-group-levels/hooks/use-group-level-store/calendar-group-plan.utilities";
import { readGroupTree } from "../layout-groups-provider/hooks/use-group-levels/hooks/use-open-group-loader/calendar-group-reads.utilities";
import {
  chooseMetrics,
  readLayoutMetrics,
} from "../metric-catalog-provider/hooks/use-catalog-status/calendar-metrics.utilities";
import { hasLoaded } from "../query-bar/calendar-follow.utilities";
import { toSortLevels } from "../query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas";
import { readOpeningLayout } from "../query-bar/components/layout-strip/hooks/use-layout-parameters/layout-names.utilities";
import { OPENING_VIEW_SEARCH } from "../query-bar/components/view-strip/view-strip.constants";

import { readCached } from "./components/layout-calendar/hooks/use-layout-calendar/hooks/use-event-calendar-events/hooks/use-calendar-loader/calendar-cache.utilities";
import {
  readEvents,
  resolveQueries,
  resolveTreeInputs,
} from "./components/layout-calendar/hooks/use-layout-calendar/hooks/use-event-calendar-events/hooks/use-calendar-loader/calendar-reads.utilities";
import {
  getLayoutDays,
  parseCalendarDate,
  toDays,
} from "./hooks/use-calendar-days/calendar-days.utilities";

import type { FacetFieldsFragment } from "../../graphql/generated/operations";
import type {
  DateSpan,
  EventsDataset,
} from "../layout-groups-provider/hooks/use-group-levels/events-api.types";
import type { ChosenMetrics } from "../metric-catalog-provider/hooks/use-catalog-status/calendar-metrics.types";
import type { LinkSearch } from "../query-bar/calendar-follow.types";
import type { EventFilterQuery } from "../query-bar/components/filter-strip/hooks/use-filter-query/event-filters.types";
import type { CalendarSearch } from "../query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.types";
import type { ResolvedView } from "../query-bar/components/view-strip/view-strip.types";
import type { CalendarData } from "./calendar-loader.types";

// 🌎 Public Functions

/**
 * Reads what the link's layout draws: events, groups, metrics and the empty notice; rejects, reading no more, once aborted.
 */
export async function loadCalendar(
  linkSearch: CalendarSearch,
  wanted: AbortSignal = new AbortController().signal,
): Promise<CalendarData> {
  const {
    anchor,
    chosen,
    dataset,
    defaultFilter,
    facets,
    read,
    search,
    views,
    visible,
  } = await readBasics(linkSearch);

  wanted.throwIfAborted();

  const failure = new AbortController();
  const signal = AbortSignal.any([wanted, failure.signal]);
  const queries = resolveQueries(search, { defaultFilter, facets, read });
  const inputs = resolveTreeInputs(search, {
    ...queries,
    anchor,
    chosen,
    facets,
  });
  const plan = planGroupTree(search, inputs);
  // Every read starts here and is waited on below, so one that fails leaves none to fail unseen.
  const groups =
    plan === null
      ? Promise.resolve(null)
      : readGroupTree(plan.query, { ...plan.options, signal });
  const events = readEvents(search, queries.selected, {
    anchor,
    grouping: queries.grouping,
    signal,
    visible,
  });
  const metrics =
    chosen === null
      ? Promise.resolve(null)
      : readLayoutMetrics({
          chosen,
          compare: search["layout.compare"],
          days: inputs.days,
          filter: queries.filter,
          grouping: queries.grouping,
        });
  const stopReads = (error: unknown): void => {
    failure.abort(error);
  };

  // A read that fails stops the others at their next request; each is still waited on below.
  groups.catch(stopReads);
  events.catch(stopReads);

  const [eventRead, groupTree, metricRead, emptiness] = await Promise.all([
    events,
    groups,
    metrics,
    describeLoad(
      search,
      { events, groups },
      { dataset, filtered: queries.filter !== null, visible },
    ),
  ]);

  return {
    anchor,
    dataset,
    emptiness,
    events: eventRead.events,
    facets,
    filter: queries.effectiveFilter,
    grouping: queries.grouping,
    groups: groupTree,
    layout: search.layout,
    metrics: metricRead,
    page: eventRead.page,
    spanning: eventRead.spanning,
    views,
  };
}

/**
 * Expands a bare opening link to Signs's parameters before the first load begins.
 */
export function toOpeningSearch(search: LinkSearch): LinkSearch {
  return !hasLoaded() &&
    search["filter"] === undefined &&
    search["group"] === undefined &&
    search["sort"] === undefined
    ? { ...search, ...OPENING_VIEW_SEARCH }
    : search;
}

// 🔏 Private Functions

/**
 * Resolves the link's days, then reads the facets, dataset and views, and asks the catalog beside them for the layout's metrics.
 */
async function readBasics(linkSearch: CalendarSearch): Promise<{
  anchor: Date;
  chosen: ChosenMetrics | null;
  dataset: EventsDataset | null;
  defaultFilter: EventFilterQuery | undefined;
  facets: FacetFieldsFragment[];
  read: DateSpan;
  search: CalendarSearch;
  views: ResolvedView[];
  visible: DateSpan;
}> {
  const { anchor, read, search, visible } = resolveWindow(linkSearch);
  const [facets, constants, chosen] = await Promise.all([
    readCached(FACETS_CACHE, JSON.stringify(toDays(visible)), async () =>
      findFacets(toDays(visible)),
    ),
    readCached(CONSTANTS_CACHE, "constants", readConstants),
    chooseMetrics({
      layout: search.layout,
      linked: search["select.metrics"],
      sort: toSortLevels(search.sort),
    }),
  ]);

  return { ...constants, anchor, chosen, facets, read, search, visible };
}

/**
 * Reads the dataset and the views, with the default one's filter, which the
 * API resolved against the data.
 */
async function readConstants(): Promise<{
  dataset: EventsDataset | null;
  defaultFilter: EventFilterQuery | undefined;
  views: ResolvedView[];
}> {
  const [dataset, { defaultView, views: found }] = await Promise.all([
    describeDataset(),
    findViews(),
  ]);
  const views: ResolvedView[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const view of found) {
    views.push(toView(view));
  }

  return {
    dataset,
    defaultFilter:
      defaultView === null ? undefined : toView(defaultView).filter,
    views,
  };
}

/**
 * The search with the opening layout, the day it anchors on (today if none), and the days it shows and reads around it.
 */
function resolveWindow(linkSearch: CalendarSearch): {
  anchor: Date;
  read: DateSpan;
  search: CalendarSearch;
  visible: DateSpan;
} {
  // The layout stays undefined only where there is no window to measure.
  const search = {
    ...linkSearch,
    layout: readOpeningLayout(linkSearch.layout),
  };
  const anchor = parseCalendarDate(search["layout.date"], new Date());

  return {
    anchor,
    search,
    ...getLayoutDays(search.layout, anchor, {
      lastDay: search["layout.end"],
      scale: search["layout.scale"],
    }),
  };
}
