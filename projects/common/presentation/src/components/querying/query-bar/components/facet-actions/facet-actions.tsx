import { QueryActions } from "./components/query-actions/query-actions";

import type { QueryActionsProperties } from "./components/query-actions/query-actions";
import type { ReactNode } from "react";

// 🔖 Type

/** The button that opens the menu, and what the menu acts on. */
export type FacetActionsProperties = QueryActionsProperties;

// 🧩 Component

/**
 * Renders a facet's actions, opened from its name or its row, for every attribute strip.
 */
export function FacetActions(
  properties: Readonly<FacetActionsProperties>,
): ReactNode {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return <QueryActions {...properties} />;
}
