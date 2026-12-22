import {
  createRootIcon,
  createTagOptions,
  describeRoot,
  listOfferedValues,
} from "../../../../../layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";
import {
  DERIVED_FIELDS,
  DERIVED_LABELS,
  NUMBER_FIELD_OPERATORS,
  NUMERIC_TAG_NAME,
  TAG_FIELD_OPERATORS,
} from "../../../use-filter-query/event-filter-fields.constants";
import {
  DISCRETE_OPERATORS,
  NUMBER_OPERATORS,
  TAG_FIELD_PREFIX,
  TAG_OPTIONS_EDITOR,
} from "../../../use-filter-query/event-filters.constants";
import {
  TAG_ALSO_UNDER,
  TAG_NOTE,
} from "../use-filter-cascader/use-filter-cascader.constants";

import type { FacetFieldsFragment } from "../../../../../../../../graphql/generated/operations";
import type {
  EventFilterField,
  EventFilterOption,
} from "../../../use-filter-query/event-filters.types";
import type { UseEventFilterFieldsResult } from "./use-event-filter-fields.types";

// 🧩 Hook

/**
 * Gives the filter fields: one per tag root and the derived ones, and what a tag option says beneath its name.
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
 * Builds the filter fields: one per tag root in the facets, then the derived fields; a root named like one of those is skipped.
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
 * What a tag option says beneath its name: its other parents, note and event count.
 */
function describeTagOption(option: EventFilterOption): string | undefined {
  const note = TAG_NOTE.safeParse(option.data).data?.note;
  const parents = TAG_ALSO_UNDER.safeParse(option.data).data?.alsoUnder ?? [];
  // Each parent's last name only: its path up to the last slash, at the start or after a comma, goes.
  const names = parents.join(", ").replaceAll(/(?:^|(?<=, ))[^,]*\/ /gu, "");
  const cue = parents.length === 0 ? undefined : `also ${names}`;

  return (
    [cue, note, option.description].filter(Boolean).join(" · ") || undefined
  );
}

/**
 * Whether every tag beneath a root ends in a number, such as "Harmonic 6", so the root reads as a number to compare.
 */
function isNumericFacet(facet: FacetFieldsFragment): boolean {
  return facet.values.every((value) => NUMERIC_TAG_NAME.test(value.name));
}
/**
 * Builds the field for one tag root, its offered tags labeled as the API answers them.
 */
function toTagField(facet: FacetFieldsFragment): EventFilterField {
  if (isNumericFacet(facet)) {
    return {
      defaultOperator: NUMBER_OPERATORS.eq,
      description: describeRoot(facet),
      icon: createRootIcon(facet),
      id: `${TAG_FIELD_PREFIX}${facet.id}`,
      label: facet.name,
      operators: NUMBER_FIELD_OPERATORS,
      type: "number",
    };
  }

  const options = createTagOptions(
    listOfferedValues(facet.values, "isFilterable"),
  );

  // A rule can pick a tag the menu leaves out, which still needs its name.
  const valueNames = new Map([[facet.id, facet.name]]);

  for (const { id, name } of facet.values) {
    valueNames.set(id, name);
  }

  return {
    defaultOperator: DISCRETE_OPERATORS.isAnyOf,
    description: describeRoot(facet),
    editor: TAG_OPTIONS_EDITOR,
    icon: createRootIcon(facet),
    id: `${TAG_FIELD_PREFIX}${facet.id}`,
    label: facet.name,
    operators: TAG_FIELD_OPERATORS,
    options,
    selectable: facet.isFilterable,
    type: "multiselect",
    valueNames,
  };
}
