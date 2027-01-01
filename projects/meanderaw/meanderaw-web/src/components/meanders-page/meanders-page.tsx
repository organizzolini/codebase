import { QueryBar } from "@codebase/presentation";

import type { UseMeandersQueryResult } from "./hooks/use-meanders-query/use-meanders-query.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the MeandersPage component.
 */
export interface MeandersPageProperties {
  /** The results, drawn after the bar and before the floating one. */
  children?: ReactNode;
  className?: string;
  query: UseMeandersQueryResult;
}

// 🧩 Component

/**
 * Renders the query bar over what the meanders' query finds.
 */
export function MeandersPage(
  properties: Readonly<MeandersPageProperties>,
): ReactNode {
  const { children, className, query } = properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="meanders-page"
    >
      <QueryBar
        catalog={query.catalog}
        onChange={query.handleChange}
        onCollapseAll={query.collapseAll}
        onExpandAll={query.expandAll}
        total={query.total}
        value={query.shown}
      >
        {children}
      </QueryBar>
    </div>
  );
}
