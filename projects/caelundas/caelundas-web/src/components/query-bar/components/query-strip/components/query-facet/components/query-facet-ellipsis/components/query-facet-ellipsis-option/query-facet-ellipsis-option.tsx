import { DropdownMenuItem } from "@codebase/presentation";

import type { QueryFacetEllipsisOptionModel } from "../../hooks/use-query-facet-ellipsis/use-query-facet-ellipsis.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The option: its icon, label, and what pressing does. */
export interface QueryFacetEllipsisOptionProperties {
  className?: string;
  option: QueryFacetEllipsisOptionModel;
}

// 🧩 Component

/**
 * Renders one item of a facet's menu, disabled when it has nothing to do.
 */
export function QueryFacetEllipsisOption(
  properties: Readonly<QueryFacetEllipsisOptionProperties>,
): ReactNode {
  const { className = "contents", option } = properties;
  const { disabled, Icon, label, onSelect } = option;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const handleClick = (): void => {
    onSelect?.();
  };

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="query-facet-ellipsis-option"
    >
      <DropdownMenuItem
        disabled={disabled}
        onClick={handleClick}
      >
        <Icon aria-hidden="true" />
        {label}
      </DropdownMenuItem>
    </div>
  );
}
