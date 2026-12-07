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
