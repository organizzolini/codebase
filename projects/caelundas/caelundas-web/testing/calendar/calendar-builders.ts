import { toFacets } from "../../src/components/calendar-frame/events-api.utilities";

import type {
  FacetFieldsFragment,
  FacetValueFieldsFragment,
} from "../../src/components/calendar-frame/events-api.types";
import type { EventGroupNode } from "../../src/components/query-bar/hooks/use-group-query/event-groups.types";
import type { AttributeFieldsFragment } from "../../src/graphql/generated/operations";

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
    section: null,
    values: [],
    ...fields,
  };
}

/** The root every mocked attribute sits under. */
export const ROOT_SLUG = "root_event";

/** A mocked root's row. */
export const ROOT_ROW: AttributeFieldsFragment = toTimeRow(ROOT_SLUG, "Event");

/** The periods a date steps by, in the API's order. */
const PERIODS = [
  ["century", "Century"],
  ["decade", "Decade"],
  ["year", "Year"],
  ["month", "Month"],
  ["week", "Week"],
  ["day", "Day"],
  ["weekday", "Weekday"],
  ["hour", "Hour"],
] as const;

/** The rows of start, end and duration: each event's own fields. */
export const DERIVED_ATTRIBUTE_ROWS: AttributeFieldsFragment[] = [
  toTimeRow("start", "Start", ""),
  toTimeRow("end", "End", "end_"),
  {
    ...toTimeRow("duration", "Duration"),
    groupingSteps: [{ name: "Day", slug: "duration_day" }],
    isFilterable: false,
    isGroupable: false,
    parents: [{ slug: ROOT_SLUG }],
    valueType: "CATEGORY",
  },
];

/**
 * The date groups the site reads from start's and end's steps.
 */
export const DERIVED_FACETS: readonly FacetFieldsFragment[] = toFacets([
  ROOT_ROW,
  ...DERIVED_ATTRIBUTE_ROWS,
]);

/**
 * A facet value as the API answers it, from the fields a test cares about.
 */
export function facetValue(
  fields: Partial<FacetValueFieldsFragment> &
    Pick<FacetValueFieldsFragment, "count" | "id" | "name">,
): FacetValueFieldsFragment {
  return {
    icon: null,
    isDefaultGroup: false,
    isFilterable: true,
    isGroupable: true,
    isSelectable: false,
    isSortable: false,
    note: null,
    section: null,
    ...fields,
  };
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
    ...fields,
  };
}

/** A root's row, or with a step `prefix`, start's or end's under the root. */
function toTimeRow(
  slug: string,
  name: string,
  prefix?: string,
): AttributeFieldsFragment {
  return {
    count: null,
    groupingSteps:
      prefix === undefined
        ? null
        : PERIODS.map(([period, stepName]) => ({
            name: stepName,
            slug: `${prefix}${period}`,
          })),
    icon: null,
    isFilterable: false,
    isGroupable: true,
    isGroupingDefault: false,
    isSelectable: true,
    isSortable: true,
    name,
    note: "",
    parents: prefix === undefined ? null : [{ slug: ROOT_SLUG }],
    section: null,
    slug,
    valueType: prefix === undefined ? null : "DATE",
  };
}
