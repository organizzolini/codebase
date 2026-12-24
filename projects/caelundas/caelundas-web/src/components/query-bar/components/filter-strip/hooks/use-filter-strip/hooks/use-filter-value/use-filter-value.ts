import { createElement } from "react";

import { useEventGroupTags } from "../../../../../../../calendar-page/components/index-calendar/components/event-menu/hooks/use-event-group-tags/use-event-group-tags";
import { useQueryMenuItems } from "../../../../../../../calendar-page/components/index-calendar/hooks/use-query-menu-items/use-query-menu-items";
import { useGroupStripItems } from "../../../../../../hooks/use-group-strip-items/use-group-strip-items";
import { FilterValueEditor } from "../../../../components/filter-value-editor/filter-value-editor";
import {
  DATE_RANGE_EDITOR,
  TAG_FIELD_PREFIX,
} from "../../../use-filter-query/event-filters.constants";
import { useEventFilterTree } from "../use-event-filter-tree/use-event-filter-tree";
import { VALUE_SEPARATOR } from "../use-filter-cascader/use-filter-cascader.constants";
import { useFilterRules } from "../use-filter-rules/use-filter-rules";

import type { QueryFacetSegmentModel } from "../../../../../query-strip/query-strip.types";
import type {
  EventFilterField,
  EventFilterOption,
  EventFilterRule,
  EventFilterValue,
} from "../../../use-filter-query/event-filters.types";
import type {
  UseFilterValueOptions,
  UseFilterValueResult,
} from "./use-filter-value.types";

// 🧩 Hook

/**
 * Gives a rule's value as a button and what it opens: a tree of the field's values to tick, or inputs to type in.
 */
export function useFilterValue(
  options: Readonly<UseFilterValueOptions>,
): UseFilterValueResult {
  const { createFilterItems, isValue, settleValues, toPickedValues } =
    options.cascader;

  // 🪝 Hooks
  const { findAncestorValues, keepHiddenValues } = useQueryMenuItems();
  const { listFolderValues } = useGroupStripItems();
  const { pluralize } = useEventGroupTags();
  const { getArity } = useFilterRules();
  const { readRuleValues } = useEventFilterTree();

  // 🏗 Setup

  // 💪 Handlers
  const createMenu: UseFilterValueResult["createValueMenu"] = (
    field,
    values,
    apply,
  ) => {
    // A tag field's own row means any of its values; other fields list only theirs.
    const [row] = createFilterItems([{ ...field, section: null }]);
    const isTagField = field.id.startsWith(TAG_FIELD_PREFIX);
    const items =
      row === undefined ? [] : isTagField ? [row] : (row.children ?? []);
    const picked = toPickedValues(field, values);
    const prefix = `${field.id}${VALUE_SEPARATOR}`;

    return {
      branchTags: true,
      cascade: false,
      defaultExpanded: [
        ...items.map((item) => item.value),
        ...listFolderValues(items),
        ...findAncestorValues(items, picked),
        ...picked,
      ],
      items,
      multiple: true,
      onValueChange: (next) => {
        apply(
          settleValues(
            keepHiddenValues(next, picked, items).map((item) =>
              item.slice(prefix.length),
            ),
            values,
            field,
          ),
        );
      },
      parentBoxes: true,
      placeholder: `Search ${pluralize(field.label.toLowerCase())}...`,
      selectable: isValue,
      value: picked,
    };
  };
  const createSegment = (
    rule: Readonly<EventFilterRule>,
    field: Readonly<EventFilterField>,
    edit: Readonly<{ apply: (value: EventFilterValue) => void; arity: string }>,
  ): QueryFacetSegmentModel => {
    const { apply, arity } = edit;
    const values = readRuleValues(rule);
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
          maximum: field.maximum,
          minimum: field.minimum,
          onApply: apply,
          value: rule.value,
        }),
      };
    }

    return {
      ...segment,
      menu: createMenu(field, values, apply),
    };
  };
  const createValueSegment: UseFilterValueResult["createValueSegment"] = (
    rule,
    field,
    apply,
  ) => {
    const arity = getArity(field, rule.operator);

    return arity === "none"
      ? undefined
      : createSegment(rule, field, { apply, arity });
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return { createValueMenu: createMenu, createValueSegment };
}

// 🔏 Private Functions

/**
 * What a rule's value says on its button, and in full.
 */
function describeValue(
  field: Readonly<EventFilterField>,
  values: readonly string[],
  isRange: boolean,
): { icon?: EventFilterOption["icon"]; label: string; title: string } {
  const options = field.options ?? [];
  const names: string[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const value of values) {
    names.push(nameValue(field, value));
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
  options: readonly EventFilterOption[],
  values: readonly string[],
  isRange: boolean,
): EventFilterOption["icon"] | undefined {
  return values.length === 1 && !isRange
    ? options.find((option) => option.value === values[0])?.icon
    : undefined;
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
 * One value's name: its option's, else its tag's when the menu leaves it out, else itself.
 */
function nameValue(field: Readonly<EventFilterField>, value: string): string {
  const option = field.options?.find((candidate) => candidate.value === value);

  return option?.label ?? field.valueNames?.get(value) ?? value;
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
