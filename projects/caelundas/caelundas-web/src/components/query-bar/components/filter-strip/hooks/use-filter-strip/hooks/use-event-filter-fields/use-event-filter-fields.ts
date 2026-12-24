import {
  createFieldIcon,
  createTagOptions,
  describeField,
  listOfferedValues,
} from "../../../../../layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";
import {
  DERIVED_FIELDS,
  DERIVED_LABELS,
  TAG_FIELD_OPERATORS,
} from "../../../use-filter-query/event-filter-fields.constants";
import {
  DISCRETE_OPERATORS,
  TAG_FIELD_PREFIX,
  TAG_OPTIONS_EDITOR,
} from "../../../use-filter-query/event-filters.constants";
import { TAG_NOTE } from "../use-filter-cascader/use-filter-cascader.constants";

import type { FacetFieldsFragment } from "../../../../../../../../graphql/generated/operations";
import type {
  EventFilterField,
  EventFilterOption,
} from "../../../use-filter-query/event-filters.types";
import type { UseEventFilterFieldsResult } from "./use-event-filter-fields.types";

// 🧩 Hook

/**
 * Gives the filter fields: one per tag field and the derived ones, and what a tag option says beneath its name.
 */
export function useEventFilterFields(): UseEventFilterFieldsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { createEventFilterFields, describeTagOption };
}

// 🔏 Private Functions

/**
 * Builds the filter fields: one per tag field in the facets, then the derived fields; a field named like one of those is skipped.
 */
function createEventFilterFields(
  facets: readonly FacetFieldsFragment[],
): EventFilterField[] {
  const fields: EventFilterField[] = [];

  // Loops rather than mapping callbacks keep the page's call stacks shallow.
  for (const facet of facets) {
    if (
      facet.values.length > 0 &&
      !DERIVED_LABELS.has(facet.name.toLowerCase())
    ) {
      fields.push(toTagField(facet));
    }
  }

  return [...fields, ...DERIVED_FIELDS];
}

/**
 * What a tag option says beneath its name: its note and event count.
 */
function describeTagOption(option: EventFilterOption): string | undefined {
  const note = TAG_NOTE.safeParse(option.data).data?.note;

  return [note, option.description].filter(Boolean).join(" · ") || undefined;
}

/**
 * Builds the field for one tag field, its offered tags labeled as the API answers them.
 */
function toTagField(facet: FacetFieldsFragment): EventFilterField {
  const options = createTagOptions(
    facet,
    listOfferedValues(facet.values, "isFilterable"),
  );

  // A rule can pick a tag the menu leaves out, which still needs its name.
  const valueNames = new Map([[facet.id, facet.name]]);

  for (const { id, name } of facet.values) {
    valueNames.set(id, name);
  }

  return {
    defaultOperator: DISCRETE_OPERATORS.isAnyOf,
    description: describeField(facet),
    editor: TAG_OPTIONS_EDITOR,
    icon: createFieldIcon(facet),
    id: `${TAG_FIELD_PREFIX}${facet.id}`,
    label: facet.name,
    operators: TAG_FIELD_OPERATORS,
    options,
    section: facet.section,
    selectable: facet.isFilterable,
    type: "multiselect",
    valueNames,
  };
}
