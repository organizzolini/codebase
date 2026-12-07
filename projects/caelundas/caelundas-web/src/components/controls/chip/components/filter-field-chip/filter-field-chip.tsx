import {
  ButtonGroup,
  ButtonGroupText,
  FilterOperatorPopover,
  flattenFilterRules,
  useFilterActions,
  useFilterChipFocused,
  useFilterFocusEmpty,
  useFilterFocusStore,
  useFilterRuleDisplay,
  useFilterState,
} from "@codebase/presentation";

import { useFilterFieldChip } from "../../../../../hooks/controls/use-filter-field-chip/use-filter-field-chip";
import { useFilterStrip } from "../../../../../hooks/filter-strip/use-filter-strip/use-filter-strip";

import { FilterFieldKebab } from "./filter-field-kebab";
import { FilterFieldName } from "./filter-field-name";
import { FilterFieldValue } from "./filter-field-value";

import type {
  EventFilterField,
  EventFilterQuery,
  EventFilterRule,
  EventFilterValue,
} from "../../../../querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { ReactNode } from "react";

// 🔖 Type

/** A rule, alternative fields, and how to write an edit back. */
export interface FilterFieldChipProperties {
  /**
   * Every field, which names a rule's own.
   */
  fields: readonly EventFilterField[];
  /**
   * The fields the chip's menu offers.
   */
  offered: readonly EventFilterField[];
  onQueryChange: (query: EventFilterQuery) => void;
  rule: EventFilterRule;
}

// 🧩 Component

/**
 * Renders a rule as a chip whose field name opens the list of fields, one picked, which replaces the rule's field.
 */
export function FilterFieldChip(
  properties: Readonly<FilterFieldChipProperties>,
): ReactNode {
  const { fields, offered, onQueryChange, rule } = properties;

  // 🪝 Hooks
  const { isRequiredFilterRule } = useFilterStrip();
  const actions = useFilterActions<EventFilterValue>();
  const { query } = useFilterState<EventFilterValue>();
  const focusStore = useFilterFocusStore();
  const isFocused = useFilterChipFocused(rule.id);
  const isFocusEmpty = useFilterFocusEmpty();

  const field = fields.find((candidate) => candidate.id === rule.path[0]);
  const operator = useFilterFieldChip().findRuleOperator(
    actions.resolveOperators,
    field,
    rule,
  );
  const display = useFilterRuleDisplay<EventFilterValue, unknown>(
    rule,
    field,
    operator,
  );

  // 🏗 Setup
  const isFirst = flattenFilterRules(query)[0]?.id === rule.id;
  const label = `${display.pathText} ${display.operatorLabel}${display.valueText}`;
  const focus = (segment: "menu" | "operator" | "value"): void => {
    focusStore.set({ autoOpen: false, id: rule.id, segment });
  };

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (field === undefined) {
    return (
      <ButtonGroup
        data-rule-id={rule.id}
        data-slot="filter-chip"
        data-unknown=""
      >
        <ButtonGroupText className="bg-background text-muted-foreground dark:bg-input/30">
          {display.pathText}
        </ButtonGroupText>
      </ButtonGroup>
    );
  }

  // 🎨 Markup
  return (
    <ButtonGroup
      aria-label={actions.labels.filterLabel(label.trim())}
      data-focused={isFocused ? "" : undefined}
      data-incomplete={rule.operator === "" ? "" : undefined}
      data-rule-id={rule.id}
      data-slot="filter-chip"
      onFocusCapture={() => {
        if (!isFocused) {
          focusStore.set({ autoOpen: false, id: rule.id, segment: null });
        }
      }}
      role="group"
      tabIndex={isFocused || (isFocusEmpty && isFirst) ? 0 : -1}
    >
      <FilterFieldName
        display={display}
        field={field}
        offered={offered}
        onQueryChange={onQueryChange}
        query={query}
        rule={rule}
      />
      <FilterOperatorPopover
        field={field}
        rule={rule}
        trigger={
          <ButtonGroupText
            className="cursor-default bg-background text-muted-foreground hover:bg-accent dark:bg-input/30"
            onPointerDown={() => {
              focus("operator");
            }}
            render={<button type="button" />}
          >
            {display.operatorLabel}
          </ButtonGroupText>
        }
      />
      <FilterFieldValue
        field={field}
        onPress={() => {
          focus("value");
        }}
        operator={operator}
        rule={rule}
        valueFullText={display.valueFullText}
        valueLabel={display.valueLabel}
        valueText={display.valueText}
      />
      <FilterFieldKebab
        label={actions.labels.chipMenu(field.label)}
        onPress={() => {
          focus("menu");
        }}
        required={isRequiredFilterRule(rule)}
        ruleId={rule.id}
      />
    </ButtonGroup>
  );
}
