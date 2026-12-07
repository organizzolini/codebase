import { ButtonGroupText, FilterOperatorPopover } from "@codebase/presentation";

import type {
  EventFilterField,
  EventFilterRule,
} from "../event-filter-model/event-filters.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The rule, field and displayed operator. */
export interface FilterOperationButtonProperties {
  field: EventFilterField;
  label: ReactNode;
  onPress: () => void;
  rule: EventFilterRule;
}

// 🧩 Component

/** Opens the operators available for a filter rule. */
export function FilterOperationButton(
  properties: Readonly<FilterOperationButtonProperties>,
): ReactNode {
  const { field, label, onPress, rule } = properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <FilterOperatorPopover
      field={field}
      rule={rule}
      trigger={
        <ButtonGroupText
          className="cursor-default bg-background text-muted-foreground hover:bg-accent dark:bg-input/30"
          onPointerDown={onPress}
          render={<button type="button" />}
        >
          {label}
        </ButtonGroupText>
      }
    />
  );
}
