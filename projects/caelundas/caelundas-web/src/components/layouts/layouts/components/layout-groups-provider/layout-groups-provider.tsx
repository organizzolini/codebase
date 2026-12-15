import { useEffect } from "react";

import { useLayoutGroupExpansion } from "../../../../../hooks/layouts/use-layout-group-expansion/use-layout-group-expansion";
import { LayoutGroupsContext } from "../../../../../hooks/layouts/use-layout-group-expansion/use-layout-group-expansion.constants";
import { keepOpenGroups } from "../../../../querying/query-bar/components/query-data/components/data-search/open-groups.utilities";

import type { ReactNode } from "react";

// 🔖 Type

/** What the toolbar and the table share the groups and pages of. */
export interface LayoutGroupsProviderProperties {
  children?: ReactNode;
  className?: string;
  /** Writes the open groups back after a user changes them. */
  onOpenChange?: (open: readonly string[]) => void;
  /** The groups the link holds open, read once when the provider mounts. */
  open?: readonly string[];
}

// 🧩 Component

/**
 * Holds the table's closed groups and pages, so the table and the toolbar's strips agree.
 */
export function LayoutGroupsProvider(
  properties: Readonly<LayoutGroupsProviderProperties>,
): ReactNode {
  const { children, className, onOpenChange, open } = properties;

  // 🪝 Hooks
  // A child whose parent the link does not hold open is never seeded.
  const { groups } = useLayoutGroupExpansion(keepOpenGroups(open ?? []));
  const { state } = groups;

  useEffect(() => {
    // Only a user's change is written: a reset clears the state without touching the link.
    if (state.touched) {
      onOpenChange?.([...state.expanded]);
    }
  }, [onOpenChange, state.expanded, state.touched]);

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
