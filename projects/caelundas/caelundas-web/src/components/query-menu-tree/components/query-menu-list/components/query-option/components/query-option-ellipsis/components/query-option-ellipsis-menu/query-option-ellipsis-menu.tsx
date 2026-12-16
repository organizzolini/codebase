import { DropdownMenuContent } from "@codebase/presentation";

import { useNodeMenu } from "../../../../../../../../hooks/use-node-menu/use-node-menu";

import type { ReactNode } from "react";

// 🔖 Type

/** The items the menu lists. */
export interface QueryOptionEllipsisMenuProperties {
  children?: ReactNode;
  className?: string;
}

// 🧩 Component

/**
 * Renders the dropdown that lists a row's items, keeping its presses and keys from reaching the row.
 */
export function QueryOptionEllipsisMenu(
  properties: Readonly<QueryOptionEllipsisMenuProperties>,
): ReactNode {
  const { children, className = "contents" } = properties;

  // 🪝 Hooks
  const { keepPress } = useNodeMenu();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="query-option-ellipsis-menu"
    >
      <DropdownMenuContent
        align="end"
        className="min-w-max"
        onClick={keepPress}
        onKeyDown={keepPress}
        onMouseDown={keepPress}
        onMouseUp={keepPress}
        onPointerDown={keepPress}
        onPointerUp={keepPress}
      >
        {children}
      </DropdownMenuContent>
    </div>
  );
}
