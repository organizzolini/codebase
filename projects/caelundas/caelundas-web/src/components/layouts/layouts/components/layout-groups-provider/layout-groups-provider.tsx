import { useLayoutGroupExpansion } from "../../../../../hooks/layouts/use-layout-group-expansion/use-layout-group-expansion";
import { LayoutGroupsContext } from "../../../../../hooks/layouts/use-layout-group-expansion/use-layout-group-expansion.constants";

import type { ReactNode } from "react";

// 🔖 Type

/** What the toolbar and the table share the groups and pages of. */
export interface LayoutGroupsProviderProperties {
  children?: ReactNode;
  className?: string;
}

// 🧩 Component

/**
 * Holds the table's closed groups and pages, so the table and the toolbar's strips agree.
 */
export function LayoutGroupsProvider(
  properties: Readonly<LayoutGroupsProviderProperties>,
): ReactNode {
  const { children, className } = properties;

  // 🪝 Hooks
  const { groups } = useLayoutGroupExpansion();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <LayoutGroupsContext value={groups}>
      <div
        className={className}
        data-testid="layout-groups-provider"
      >
        {children}
      </div>
    </LayoutGroupsContext>
  );
}
