import type { EventTagRootEntity } from "../tags/modules/facets/event-facet.entities";

// 🔐 Private Constants

const DERIVED_TAG_ROOT_FLAGS = {
  isDefaultGroup: false,
  isDerived: true,
  isFilterable: true,
  isGroupable: true,
  isSelectable: true,
  isSortable: true,
};

// 🔑 Public Constants

/** What a filter argument keeps, written once for both queries. */
export const EVENT_FILTER_ARGUMENT_DESCRIPTION =
  "Keeps only the events that meet this nested AND/OR filter, whose top-level date rule (path date, operator between, the first and last local day) names the days read; rules that are not finished are left out.";

/** What the grouping argument reads, written once. */
export const EVENT_GROUPING_ARGUMENT_DESCRIPTION =
  "The levels to read each event's group keys for, and the field it is colored by; each event comes back with one list of keys per level, so an event with two planets is under both and one with no key at a level has an empty list there.";

/** What the page argument cuts out, written once. */
export const EVENT_PAGE_ARGUMENT_DESCRIPTION =
  "The page of top-level rows wanted, after the filter, grouping and sort: groups when grouped, events otherwise. The first page of 100 when absent.";

/** What the select argument keeps, written once for both queries. */
export const EVENT_SELECT_ARGUMENT_DESCRIPTION =
  "The columns and tags wanted of each event; the events query returns only those. It never changes which groups exist, so eventGroups reads and ignores it.";

/** What the sort argument orders, written once for both queries. */
export const EVENT_SORT_ARGUMENT_DESCRIPTION =
  "The levels to order by, the first first and later ones breaking ties; none keeps the earliest first. Events come back in this order and groups are ordered by it too, by their own key or an aggregate such as their event count. Events or groups with no tag beneath the sort's tag come last ascending and first descending. A sort by a tag the isSortable flag keeps out, or by metric, is rejected.";

/** Milliseconds in a minute. */
export const MILLISECONDS_PER_MINUTE = 60_000;

/** The temporality of an event that starts where it ends. */
export const INSTANT = "Instant";

/** The temporality of an event that lasts. */
export const DURATION = "Duration";

/** The fields derived from each event's times, under the ids group links use. */
export const DERIVED_TAG_ROOTS: readonly EventTagRootEntity[] = [
  {
    description: "The year an event starts in",
    icon: "calendar",
    id: "year",
    name: "Start / Year",
  },
  {
    description: "The month an event starts in",
    icon: "calendar-days",
    id: "month",
    name: "Start / Month",
  },
  {
    description: "The month an event ends in",
    icon: "calendar-days",
    id: "end-month",
    name: "End / Month",
  },
  {
    description: "The week, Sunday to Saturday, an event starts in",
    icon: "calendar-clock",
    id: "week",
    name: "Start / Week",
  },
  {
    description: "The day an event starts on",
    icon: "calendar-1",
    id: "day",
    name: "Start / Day",
  },
  {
    description: "The day of the week an event starts on",
    icon: "calendar-check",
    id: "weekday",
    name: "Start / Weekday",
  },
  {
    description: "The hour of the day an event starts in",
    icon: "clock",
    id: "hour",
    name: "Start / Hour",
  },
  {
    description: "How long an event lasts",
    icon: "timer",
    id: "duration",
    name: "Duration",
  },
].map(({ description, icon, id, name }) => ({
  ...DERIVED_TAG_ROOT_FLAGS,
  icon,
  id,
  name,
  note: description,
  slug: id,
  values: [],
}));
