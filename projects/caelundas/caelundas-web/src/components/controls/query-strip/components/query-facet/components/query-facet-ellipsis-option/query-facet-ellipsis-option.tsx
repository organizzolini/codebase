import { DropdownMenuItem } from "@codebase/presentation";

import type { QueryFacetEllipsisOptionModel } from "../../../../../../../hooks/query-strip/use-query-facet-ellipsis/use-query-facet-ellipsis.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The option: its icon, label, and what pressing does. */
export interface QueryFacetEllipsisOptionProperties {
  className?: string | undefined;
  option: QueryFacetEllipsisOptionModel;
}

// 🧩 Component

/**
 * Renders one item of a facet's menu, disabled when it has nothing to do.
 */
export function QueryFacetEllipsisOption(
  properties: Readonly<QueryFacetEllipsisOptionProperties>,
): ReactNode {
  const { className, option } = properties;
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
    <DropdownMenuItem
      className={className}
      data-testid="query-facet-ellipsis-option"
      disabled={disabled}
      onClick={handleClick}
    >
      <Icon aria-hidden="true" />
      {label}
    </DropdownMenuItem>
  );
}
