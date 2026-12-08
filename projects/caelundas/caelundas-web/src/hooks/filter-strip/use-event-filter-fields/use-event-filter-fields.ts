import {
  DERIVED_FIELDS,
  DERIVED_LABELS,
  NUMBER_FIELD_OPERATORS,
  NUMERIC_TAG_NAME,
  TAG_FIELD_OPERATORS,
} from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filter-fields.constants";
import {
  createRootIcon,
  createTagOptions,
  describeRoot,
  listOfferedValues,
} from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filter-fields.utilities";
import {
  NUMBER_OPERATORS,
  TAG_FIELD_PREFIX,
  TAG_OPERATORS,
  TAG_OPTIONS_EDITOR,
} from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.constants";
import {
  TAG_ALSO_UNDER,
  TAG_NOTE,
} from "../../query/use-query-menu-tree/hooks/use-filter-cascader/use-filter-cascader.constants";

import type {
  EventFilterField,
  EventFilterOption,
} from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { FacetFieldsFragment } from "../../../graphql/generated/operations";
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
 * Builds the field for one tag root. Each option is labeled with its path
 * beneath the root, so a nested tag reads in context.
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
    facet,
    listOfferedValues(facet.values, "isFilterable"),
  );

  return {
    defaultOperator: TAG_OPERATORS.isAnyOf,
    description: describeRoot(facet),
    editor: TAG_OPTIONS_EDITOR,
    icon: createRootIcon(facet),
    id: `${TAG_FIELD_PREFIX}${facet.id}`,
    label: facet.name,
    operators: TAG_FIELD_OPERATORS,
    options,
    selectable: facet.isFilterable,
    type: "multiselect",
  };
}
