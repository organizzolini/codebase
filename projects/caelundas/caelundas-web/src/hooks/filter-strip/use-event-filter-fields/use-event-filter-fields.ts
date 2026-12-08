import { Link2 } from "lucide-react";
import { createElement } from "react";

import {
  TAG_ALSO_UNDER,
  TAG_NOTE,
} from "../../../components/controls/query-cascader/components/filter-cascader/filter-cascader.constants";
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
import { useFilterTagEditor } from "../../controls/use-filter-tag-editor/use-filter-tag-editor";

import type {
  EventFilterField,
  EventFilterValue,
} from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { FacetFieldsFragment } from "../../../graphql/generated/operations";
import type { UseFilterTagEditorResult } from "../../controls/use-filter-tag-editor/use-filter-tag-editor.types";
import type { UseEventFilterFieldsResult } from "./use-event-filter-fields.types";
import type {
  FilterOption,
  FilterValueDisplayContext,
} from "@codebase/presentation";
import type { ReactNode } from "react";

// 🧩 Hook

/**
 * Gives the filter fields: one per tag root and the derived ones, and what a tag option says beneath its name.
 */
export function useEventFilterFields(): UseEventFilterFieldsResult {
  // 🪝 Hooks
  const { describeAlsoUnder } = useFilterTagEditor();

  // 🏗 Setup

  // 💪 Handlers
  /**
   * Builds the filter fields, a tag's chip noting its other parents.
   */
  function createFields(
    facets: readonly FacetFieldsFragment[],
  ): EventFilterField[] {
    return createEventFilterFields(facets, describeAlsoUnder);
  }

  // ♻️ Lifecycle

  // 🎁 Result
  return { createEventFilterFields: createFields, describeTagOption };
}

// 🔏 Private Functions

/**
 * Builds the filter fields: one per tag root in the facets, then the derived fields; a root named like one of those is skipped.
 */
function createEventFilterFields(
  facets: readonly FacetFieldsFragment[],
  describeAlsoUnder: UseFilterTagEditorResult["describeAlsoUnder"],
): EventFilterField[] {
  const fields: EventFilterField[] = [];

  // Loops rather than mapping callbacks keep the page's call stacks shallow.
  for (const facet of facets) {
    if (
      facet.values.length > 0 &&
      !DERIVED_LABELS.has(facet.name.toLowerCase())
    ) {
      fields.push(toTagField(facet, describeAlsoUnder));
    }
  }

  return [...fields, ...DERIVED_FIELDS];
}

/**
 * What a tag option says beneath its name: its other parents, note and event count.
 */
function describeTagOption(option: FilterOption): string | undefined {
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
 * What a tag rule's chip shows: one tag with its icon, and a link mark if it has several parents, else a count.
 */
function renderTagValue(
  context: FilterValueDisplayContext<EventFilterValue>,
  describeAlsoUnder: UseFilterTagEditorResult["describeAlsoUnder"],
): ReactNode {
  const { field, labels, options, values } = context;
  const [option] = options;

  if (values.length === 0) {
    return labels.selectPlaceholder;
  }

  if (values.length > 1) {
    return labels.valueCount(values.length);
  }

  const alsoUnder =
    option === undefined ? undefined : describeAlsoUnder(option);
  const selected = option ?? rootTagDisplay(field, values[0]);

  return createElement(
    "span",
    { className: "flex items-center gap-1.5" },
    selected.icon,
    selected.label,
    alsoUnder === undefined
      ? null
      : createElement(
          "span",
          {
            "aria-label": alsoUnder.title,
            className: "text-muted-foreground flex shrink-0 items-center",
            "data-testid": "chip-also-under",
            role: "img",
            title: alsoUnder.title,
          },
          createElement(Link2, { "aria-hidden": true, className: "size-3" }),
        ),
  );
}

/** Show a root's name and icon when its own ID is picked. */
function rootTagDisplay(
  field: EventFilterField,
  value: unknown,
): { icon: ReactNode; label: string } {
  const root =
    field.id.startsWith(TAG_FIELD_PREFIX) &&
    value === field.id.slice(TAG_FIELD_PREFIX.length);

  return {
    icon: root ? field.icon : undefined,
    label: root ? field.label : String(value),
  };
}

/**
 * Builds the field for one tag root. Each option is labeled with its path
 * beneath the root, so a nested tag reads in context.
 */
function toTagField(
  facet: FacetFieldsFragment,
  describeAlsoUnder: UseFilterTagEditorResult["describeAlsoUnder"],
): EventFilterField {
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
    renderValue: (context): ReactNode =>
      renderTagValue(context, describeAlsoUnder),
    selectable: facet.isFilterable,
    type: "multiselect",
  };
}
