import type { EventGroupNode } from "../../src/components/query-bar/components/group-strip/hooks/use-group-query/event-groups.types";
import type {
  EventGroupKeyFieldsFragment,
  FacetFieldsFragment,
  FacetValueFieldsFragment,
} from "../../src/graphql/generated/operations";

/**
 * A facet as the API answers it, from the fields a test cares about.
 */
export function facet(
  fields: Partial<FacetFieldsFragment> &
    Pick<FacetFieldsFragment, "id" | "name">,
): FacetFieldsFragment {
  return {
    icon: null,
    isDefaultGroup: true,
    isDerived: false,
    isFilterable: true,
    isGroupable: true,
    isSelectable: true,
    isSortable: true,
    note: null,
    values: [],
    ...fields,
  };
}

/**
 * The roots the API derives from event times, always groupable.
 */
export const DERIVED_FACETS: readonly FacetFieldsFragment[] = [
  ["year", "calendar", "Start / Year", "The year an event starts in", false],
  [
    "month",
    "calendar-days",
    "Start / Month",
    "The month an event starts in",
    false,
  ],
  [
    "week",
    "calendar-clock",
    "Start / Week",
    "The week, Sunday to Saturday, an event starts in",
    false,
  ],
  ["day", "calendar-1", "Start / Day", "The day an event starts on", false],
  [
    "weekday",
    "calendar-check",
    "Start / Weekday",
    "The day of the week an event starts on",
    true,
  ],
  [
    "hour",
    "clock",
    "Start / Hour",
    "The hour of the day an event starts in",
    true,
  ],
  ["end-year", "calendar", "End / Year", "The year an event ends in", false],
  [
    "end-month",
    "calendar-days",
    "End / Month",
    "The month an event ends in",
    false,
  ],
  [
    "end-week",
    "calendar-clock",
    "End / Week",
    "The week, Sunday to Saturday, an event ends in",
    false,
  ],
  ["end-day", "calendar-1", "End / Day", "The day an event ends on", false],
  [
    "end-weekday",
    "calendar-check",
    "End / Weekday",
    "The day of the week an event ends on",
    false,
  ],
  [
    "end-hour",
    "clock",
    "End / Hour",
    "The hour of the day an event ends in",
    false,
  ],
  [
    "during-year",
    "calendar",
    "During / Year",
    "The years an event covers",
    false,
  ],
  [
    "during-month",
    "calendar-days",
    "During / Month",
    "The months an event covers",
    false,
  ],
  [
    "during-week",
    "calendar-clock",
    "During / Week",
    "The weeks, Sunday to Saturday, an event covers",
    false,
  ],
  [
    "during-day",
    "calendar-1",
    "During / Day",
    "The days an event covers",
    false,
  ],
  ["duration", "timer", "Duration", "How long an event lasts", true],
].map(([id, icon, name, note, isFilterable]) =>
  facet({
    icon: String(icon),
    id: String(id),
    isDefaultGroup: false,
    isDerived: true,
    isFilterable: Boolean(isFilterable),
    isSelectable: false,
    isSortable: false,
    name: String(name),
    note: String(note),
  }),
);

/**
 * A facet value as the API answers it, from the fields a test cares about.
 */
export function facetValue(
  fields: Partial<FacetValueFieldsFragment> &
    Pick<FacetValueFieldsFragment, "count" | "depth" | "id" | "name" | "path">,
): FacetValueFieldsFragment {
  return {
    alsoUnder: [],
    icon: null,
    isDefaultGroup: true,
    isFilterable: true,
    isGroupable: true,
    isSelectable: true,
    isSortable: true,
    label: fields.name,
    note: null,
    ...fields,
  };
}

/**
 * A group key as the API answers it, from the fields a test cares about.
 */
export function groupKey(
  fields: Partial<EventGroupKeyFieldsFragment> &
    Pick<EventGroupKeyFieldsFragment, "key">,
): EventGroupKeyFieldsFragment {
  return { label: null, path: null, rank: null, ...fields };
}

/**
 * A group of the tree, from the fields a test cares about: no children, one level.
 */
export function groupNode(
  fields: Partial<EventGroupNode> & Pick<EventGroupNode, "id" | "label">,
): EventGroupNode {
  return {
    children: [],
    count: fields.events?.length ?? 0,
    events: [],
    key: fields.id,
    level: 0,
    path: [fields.label],
    ...fields,
  };
}
