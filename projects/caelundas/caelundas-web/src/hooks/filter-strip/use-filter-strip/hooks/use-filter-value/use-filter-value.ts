import { createElement } from "react";

import { VALUE_SEPARATOR } from "../../../../../components/controls/query-cascader/components/filter-cascader/filter-cascader.constants";
import { DATE_RANGE_EDITOR } from "../../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.constants";
import { FilterValueEditor } from "../../../../../components/querying/query-bar/components/filter-strip/components/filter-value-editor/filter-value-editor";
import { useGroupStripItems } from "../../../../group-strip/use-group-strip-items/use-group-strip-items";
import { useQueryMenuItems } from "../../../../query/use-query-menu-tree/hooks/use-query-menu-items/use-query-menu-items";
import { useFilterRules } from "../use-filter-rules/use-filter-rules";

import type { QueryFacetSegmentModel } from "../../../../../components/controls/query-strip/query-strip.types";
import type {
  EventFilterField,
  EventFilterRule,
  EventFilterValue,
} from "../../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type {
  UseFilterValueOptions,
  UseFilterValueResult,
} from "./use-filter-value.types";
import type { FilterOperator, FilterOption } from "@codebase/presentation";

// 🧩 Hook

/**
 * Gives a rule's value as a button and what it opens: a tree of the field's values to tick, or inputs to type in.
 */
export function useFilterValue(
  options: Readonly<UseFilterValueOptions>,
): UseFilterValueResult {
  const { createFilterItems, isValue, toPickedValues } = options.cascader;

  // 🪝 Hooks
  const { findAncestorValues, keepHiddenValues } = useQueryMenuItems();
  const { toTaggedIds } = useGroupStripItems();
  const { listOperators } = useFilterRules();

  // 🏗 Setup

  // 💪 Handlers
  const createSegment = (
    rule: Readonly<EventFilterRule>,
    field: Readonly<EventFilterField>,
    edit: Readonly<{ apply: (value: EventFilterValue) => void; arity: string }>,
  ): QueryFacetSegmentModel => {
    const { apply, arity } = edit;
    const values = readValues(rule.value);
    const shown = describeValue(field, values, arity === "range");
    const segment: QueryFacetSegmentModel = {
      key: "value",
      label: shown.label,
      title: shown.title,
      ...(shown.icon === undefined ? {} : { icon: shown.icon }),
    };

    if (field.type !== "multiselect" || field.options === undefined) {
      return {
        ...segment,
        panel: createElement(FilterValueEditor, {
          count: arity === "range" ? 2 : 1,
          kind: toKind(field),
          label: field.label,
          onApply: apply,
          value: rule.value,
        }),
      };
    }

    const items = createFilterItems([field])[0]?.children ?? [];
    const picked = toPickedValues(field, values);
    const prefix = `${field.id}${VALUE_SEPARATOR}`;

    return {
      ...segment,
      menu: {
        branchTags: true,
        cascade: false,
        defaultExpanded: [
          ...items.map((item) => item.value),
          ...findAncestorValues(items, picked),
          ...picked,
        ],
        items,
        multiple: true,
        onValueChange: (next) => {
          apply(
            toTaggedIds(keepHiddenValues(next, picked, items), picked).map(
              (item) => item.slice(prefix.length),
            ),
          );
        },
        parentBoxes: true,
        placeholder: `Search ${field.label.toLowerCase()}...`,
        selectable: isValue,
        value: picked,
        verb: "Filter",
      },
    };
  };
  const createValueSegment: UseFilterValueResult["createValueSegment"] = (
    rule,
    field,
    apply,
  ) => {
    const arity = getArity(listOperators(field), rule.operator);

    return arity === "none"
      ? undefined
      : createSegment(rule, field, { apply, arity });
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return { createValueSegment };
}

// 🔏 Private Functions

/**
 * What a rule's value says on its button, and in full.
 */
function describeValue(
  field: Readonly<EventFilterField>,
  values: readonly string[],
  isRange: boolean,
): { icon?: FilterOption["icon"]; label: string; title: string } {
  const options = field.options ?? [];
  const names: string[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const value of values) {
    names.push(
      options.find((option) => option.value === value)?.label ?? value,
    );
  }

  const icon = findIcon(options, values, isRange);

  return {
    label: labelValue(field, names, isRange),
    title: names.join(isRange ? " – " : ", "),
    ...(icon === undefined ? {} : { icon }),
  };
}

/**
 * The icon of the one option a button names; a pick of several or a range has none.
 */
function findIcon(
  options: readonly FilterOption[],
  values: readonly string[],
  isRange: boolean,
): FilterOption["icon"] | undefined {
  return values.length === 1 && !isRange
    ? options.find((option) => option.value === values[0])?.icon
    : undefined;
}

/**
 * The kind of value an operator takes: none, one, a list, or a range.
 */
function getArity(
  operators: readonly FilterOperator[],
  operator: string,
): string {
  return (
    operators.find((candidate) => candidate.value === operator)?.arity ?? "one"
  );
}

/**
 * The words on a value's button: its name, a range's two ends, a count of several, or what to do when it has none.
 */
function labelValue(
  field: Readonly<EventFilterField>,
  names: readonly string[],
  isRange: boolean,
): string {
  if (names.length === 0) {
    return field.type === "multiselect" ? "Select..." : "Enter...";
  }

  return isRange || names.length === 1
    ? names.join(" – ")
    : `${String(names.length)} selected`;
}

/**
 * The values a rule holds as text, the empty ones dropped.
 */
function readValues(value: EventFilterRule["value"]): string[] {
  const items: readonly EventFilterValue[] = Array.isArray(value)
    ? value
    : [value ?? null];
  const values: string[] = [];

  for (const item of items) {
    if (item !== null && item !== "") {
      values.push(String(item));
    }
  }

  return values;
}

/**
 * What a field's inputs take: days, numbers or text.
 */
function toKind(field: Readonly<EventFilterField>): "date" | "number" | "text" {
  if (field.editor === DATE_RANGE_EDITOR) {
    return "date";
  }

  return field.type === "number" ? "number" : "text";
}
