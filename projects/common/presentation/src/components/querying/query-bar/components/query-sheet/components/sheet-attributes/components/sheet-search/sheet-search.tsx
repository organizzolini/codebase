import { QueryMenuReason } from "../../../../../../../query-menu-tree/components/query-menu-reason/query-menu-reason";
import { QuerySearch } from "../../../../../../../query-menu-tree/components/query-search/query-search";

import type { QuerySearchProperties } from "../../../../../../../query-menu-tree/components/query-search/query-search";
import type { ReactNode } from "react";

// 🔖 Type

/** The search box's props, and why not every row is listed. */
export interface SheetSearchProperties extends QuerySearchProperties {
  reason: string;
}

// 🧩 Component

/**
 * Renders the sheet's search box, which Escape empties before anything closes.
 */
export function SheetSearch(
  properties: Readonly<SheetSearchProperties>,
): ReactNode {
  const { className = "shrink-0 px-2", reason, ...search } = properties;
  const { onChange, query } = search;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="sheet-search"
      onKeyDown={(event) => {
        if (event.key === "Escape" && query !== "") {
          event.stopPropagation();
          onChange("");
        }
      }}
      role="presentation"
    >
      <QuerySearch
        {...search}
        className="p-1 [&_[data-slot=input-group]]:h-11 [&_input]:h-11"
      />
      <QueryMenuReason reason={reason} />
    </div>
  );
}
