import { readOpeningLayout } from "../../../../../../../hooks/layouts/use-layout-parameters/layout-names.utilities";
import { DEFAULT_PAGE_SIZE } from "../../../page-strip/page-strip.constants";
import {
  describeDataset,
  findFacets,
  findViews,
  toView,
} from "../data-api/events-api.utilities";
import {
  getLayoutDays,
  parseCalendarDate,
  toDays,
} from "../data-days/calendar-days.utilities";

import { readCached } from "./calendar-cache.utilities";
import { describeLoad } from "./calendar-emptiness.utilities";
import { planGroupTree } from "./calendar-group-plan.utilities";
import { readGroupTree } from "./calendar-groups.utilities";
import { CONSTANTS_CACHE, FACETS_CACHE } from "./calendar-loader.constants";
import {
  readEvents,
  resolveQueries,
  resolveTreeInputs,
} from "./calendar-reads.utilities";

import type { FacetFieldsFragment } from "../../../../../../../graphql/generated/operations";
import type { EventFilterQuery } from "../../../filter-strip/components/event-filter-model/event-filters.types";
import type { ResolvedView } from "../../../view-strip/components/views/views.types";
import type { CalendarSearch } from "../data-search/calendar-search.types";
import type { CalendarData } from "./calendar-loader.types";
import type { DateSpan, EventsDataset } from "./calendar-records.types";

// 🌎 Public Functions

/**
 * Reads the events in the view's period, plus a buffer, that pass the filter, with the groups and metrics its layout shows.
 * Reads are cached by period and filter.
 */
export async function loadCalendar(
  linkSearch: CalendarSearch,
): Promise<CalendarData> {
  const { anchor, read, search, visible } = resolveWindow(linkSearch);
  const { dataset, defaultFilter, facets, views } = await readBasics(visible);
  const queries = resolveQueries(search, { defaultFilter, facets, read });
  // The catalog read, which the groups of a metric layout wait on, needs none of the rest, and a failure of it leaves no read started.
  const { inputs, metrics } = await resolveTreeInputs(search, {
    ...queries,
    anchor,
    facets,
  });
  const plan = planGroupTree(search, inputs);
  const settle = { dataset, filtered: queries.filter !== null, visible };
  // Every read starts here and is waited on below, so one that fails leaves none to fail unseen.
  const groups =
    plan === null
      ? Promise.resolve(null)
      : readGroupTree(plan.query, plan.options);
  const events = readEvents(search, queries.selected, {
    anchor,
    grouping: queries.grouping,
    visible,
  });
  const explanation = describeLoad(search, { events, groups }, settle);
  const [eventRead, groupTree, metricRead, emptiness] = await Promise.all([
    events,
    groups,
    metrics,
    explanation,
  ]);

  return {
    anchor,
    dataset,
    emptiness,
    events: eventRead.events,
    facets,
    filter: queries.effectiveFilter,
    filtered: settle.filtered,
    grouping: queries.grouping,
    groups: groupTree,
    layout: search.layout,
    metrics: metricRead,
    page: eventRead.page,
    pageQuery: {
      limit: search.limit ?? DEFAULT_PAGE_SIZE,
      page: search.page ?? 1,
    },
    spanning: eventRead.spanning,
    views,
  };
}

// 🔏 Private Functions

/**
 * Reads the view's facets, plus the dataset and views, which hold for any
 * period.
 */
async function readBasics(visible: DateSpan): Promise<{
  dataset: EventsDataset | null;
  defaultFilter: EventFilterQuery | undefined;
  facets: FacetFieldsFragment[];
  views: ResolvedView[];
}> {
  const [facets, constants] = await Promise.all([
    readCached(FACETS_CACHE, JSON.stringify(toDays(visible)), async () =>
      findFacets(toDays(visible)),
    ),
    readCached(CONSTANTS_CACHE, "constants", readConstants),
  ]);

  return { ...constants, facets };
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
