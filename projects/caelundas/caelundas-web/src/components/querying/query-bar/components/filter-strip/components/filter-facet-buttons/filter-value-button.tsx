import { ButtonGroupText, FilterValuePopover } from "@codebase/presentation";

import type {
  EventFilterField,
  EventFilterRule,
} from "../event-filter-model/event-filters.types";
import type { FilterOperator } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * A rule's value as read, and what presses it.
 */
export interface FilterValueButtonProperties {
  field: EventFilterField;
  onPress: () => void;
  operator: FilterOperator | undefined;
  rule: EventFilterRule;
  valueFullText: string;
  valueLabel: ReactNode;
  valueText: string;
}

// 🧩 Component

/**
 * Renders a rule's value as a button opening its editor; nothing for a rule whose operator takes none.
 */
export function FilterValueButton(
  properties: Readonly<FilterValueButtonProperties>,
): ReactNode {
  const {
    field,
    onPress,
    operator,
    rule,
    valueFullText,
    valueLabel,
    valueText,
  } = properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (rule.operator === "" || operator?.arity === "none") {
    return null;
  }

  // 🎨 Markup
  return (
    <FilterValuePopover
      field={field}
      operator={operator}
      rule={rule}
      trigger={
        <ButtonGroupText
          aria-label={valueText}
          className="cursor-default bg-background hover:bg-accent dark:bg-input/30"
          onPointerDown={onPress}
          render={<button type="button" />}
          title={valueFullText === valueText ? undefined : valueFullText}
        >
          {valueLabel}
        </ButtonGroupText>
      }
    />
  );
}
