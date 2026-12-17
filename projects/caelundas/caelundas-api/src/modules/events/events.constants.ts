import type { EventTagRootEntity } from "./modules/tags/modules/facets/event-facet.entities";
import type { GraphQLData } from "@codebase/interface";

// 🔐 Private Constants

// 🔑 Public Constants

/** What a filter argument keeps, written once for both queries. */
export const EVENT_FILTER_ARGUMENT_DESCRIPTION =
  "Keeps only the events that meet this nested AND/OR filter, whose top-level date rule (path date, operator between, the first and last local day) names the days read; rules that are not finished are left out.";

/** What the grouping argument reads, written once. */
export const EVENT_GROUPING_ARGUMENT_DESCRIPTION =
  "The levels to read each event's group keys for, and the field it is colored by; each event comes back with one list of keys per level, so an event with two planets is under both and one with no key at a level has an empty list there.";

/** What the parent argument of eventPage names, written once. */
export const EVENT_PAGE_PARENT_ARGUMENT_DESCRIPTION =
  "The id of one group to page the events of, instead of the whole list: its events, all levels beneath it, paged as events, with no groups. A group with children still returns the events of every level beneath it; an id the grouping lacks has none.";

/** What the page argument cuts out, written once. */
export const EVENT_PAGE_ARGUMENT_DESCRIPTION =
  "The page of top-level rows wanted, after the filter, grouping and sort: groups when grouped, events otherwise. The first page of 100 when absent.";

/** What the select argument keeps, written once for both queries. */
export const EVENT_SELECT_ARGUMENT_DESCRIPTION =
  "The columns and tags wanted of each event; the events query returns only those. It never changes which groups exist, so eventGroupPages uses it only for the events it opens.";

/** What the sort argument orders, written once for both queries. */
export const EVENT_SORT_ARGUMENT_DESCRIPTION =
  "The levels to order by, the first first and later ones breaking ties; none keeps the earliest first. Events come back in this order and groups are ordered by it too, by their own key or an aggregate such as their event count. Events or groups with no tag beneath the sort's tag come last ascending and first descending. A sort by a tag the isSortable flag keeps out, or by metric, is rejected.";

/** Milliseconds in a minute. */
export const MILLISECONDS_PER_MINUTE = 60_000;

/** The temporality of an event that starts where it ends. */
export const INSTANT = "Instant";

/** The temporality of an event that lasts. */
export const DURATION = "Duration";

/**
 * The fields derived from each event's times, under the ids group links use: always groupable, never selectable or sortable, filterable only where the filter has a field of that id.
 */
export const DERIVED_TAG_ROOTS: readonly GraphQLData<EventTagRootEntity>[] = [
  {
    icon: "calendar",
    id: "year",
    isDefaultGroup: false,
    isDerived: true,
    isFilterable: false,
    isGroupable: true,
    isSelectable: false,
    isSortable: false,
    name: "Start / Year",
    note: "The year an event starts in",
    slug: "year",
    values: [],
  },
  {
    icon: "calendar-days",
    id: "month",
    isDefaultGroup: false,
    isDerived: true,
    isFilterable: false,
    isGroupable: true,
    isSelectable: false,
    isSortable: false,
    name: "Start / Month",
    note: "The month an event starts in",
    slug: "month",
    values: [],
  },
  {
    icon: "calendar-clock",
    id: "week",
    isDefaultGroup: false,
    isDerived: true,
    isFilterable: false,
    isGroupable: true,
    isSelectable: false,
    isSortable: false,
    name: "Start / Week",
    note: "The week, Sunday to Saturday, an event starts in",
    slug: "week",
    values: [],
  },
  {
    icon: "calendar-1",
    id: "day",
    isDefaultGroup: false,
    isDerived: true,
    isFilterable: false,
    isGroupable: true,
    isSelectable: false,
    isSortable: false,
    name: "Start / Day",
    note: "The day an event starts on",
    slug: "day",
    values: [],
  },
  {
    icon: "calendar-check",
    id: "weekday",
    isDefaultGroup: false,
    isDerived: true,
    isFilterable: true,
    isGroupable: true,
    isSelectable: false,
    isSortable: false,
    name: "Start / Weekday",
    note: "The day of the week an event starts on",
    slug: "weekday",
    values: [],
  },
  {
    icon: "clock",
    id: "hour",
    isDefaultGroup: false,
    isDerived: true,
    isFilterable: true,
    isGroupable: true,
    isSelectable: false,
    isSortable: false,
    name: "Start / Hour",
    note: "The hour of the day an event starts in",
    slug: "hour",
    values: [],
  },
  {
    icon: "calendar",
    id: "end-year",
    isDefaultGroup: false,
    isDerived: true,
    isFilterable: false,
    isGroupable: true,
    isSelectable: false,
    isSortable: false,
    name: "End / Year",
    note: "The year an event ends in",
    slug: "end-year",
    values: [],
  },
  {
    icon: "calendar-days",
    id: "end-month",
    isDefaultGroup: false,
    isDerived: true,
    isFilterable: false,
    isGroupable: true,
    isSelectable: false,
    isSortable: false,
    name: "End / Month",
    note: "The month an event ends in",
    slug: "end-month",
    values: [],
  },
  {
    icon: "calendar-clock",
    id: "end-week",
    isDefaultGroup: false,
    isDerived: true,
    isFilterable: false,
    isGroupable: true,
    isSelectable: false,
    isSortable: false,
    name: "End / Week",
    note: "The week, Sunday to Saturday, an event ends in",
    slug: "end-week",
    values: [],
  },
  {
    icon: "calendar-1",
    id: "end-day",
    isDefaultGroup: false,
    isDerived: true,
    isFilterable: false,
    isGroupable: true,
    isSelectable: false,
    isSortable: false,
    name: "End / Day",
    note: "The day an event ends on",
    slug: "end-day",
    values: [],
  },
  {
    icon: "calendar-check",
    id: "end-weekday",
    isDefaultGroup: false,
    isDerived: true,
    isFilterable: false,
    isGroupable: true,
    isSelectable: false,
    isSortable: false,
    name: "End / Weekday",
    note: "The day of the week an event ends on",
    slug: "end-weekday",
    values: [],
  },
  {
    icon: "clock",
    id: "end-hour",
    isDefaultGroup: false,
    isDerived: true,
    isFilterable: false,
    isGroupable: true,
    isSelectable: false,
    isSortable: false,
    name: "End / Hour",
    note: "The hour of the day an event ends in",
    slug: "end-hour",
    values: [],
  },
  {
    icon: "calendar",
    id: "during-year",
    isDefaultGroup: false,
    isDerived: true,
    isFilterable: false,
    isGroupable: true,
    isSelectable: false,
    isSortable: false,
    name: "During / Year",
    note: "The years an event covers",
    slug: "during-year",
    values: [],
  },
  {
    icon: "calendar-days",
    id: "during-month",
    isDefaultGroup: false,
    isDerived: true,
    isFilterable: false,
    isGroupable: true,
    isSelectable: false,
    isSortable: false,
    name: "During / Month",
    note: "The months an event covers",
    slug: "during-month",
    values: [],
  },
  {
    icon: "calendar-clock",
    id: "during-week",
    isDefaultGroup: false,
    isDerived: true,
    isFilterable: false,
    isGroupable: true,
    isSelectable: false,
    isSortable: false,
    name: "During / Week",
    note: "The weeks, Sunday to Saturday, an event covers",
    slug: "during-week",
    values: [],
  },
  {
    icon: "calendar-1",
    id: "during-day",
    isDefaultGroup: false,
    isDerived: true,
    isFilterable: false,
    isGroupable: true,
    isSelectable: false,
    isSortable: false,
    name: "During / Day",
    note: "The days an event covers",
    slug: "during-day",
    values: [],
  },
  {
    icon: "timer",
    id: "duration",
    isDefaultGroup: false,
    isDerived: true,
    isFilterable: true,
    isGroupable: true,
    isSelectable: false,
    isSortable: false,
    name: "Duration",
    note: "How long an event lasts",
    slug: "duration",
    values: [],
  },
];
