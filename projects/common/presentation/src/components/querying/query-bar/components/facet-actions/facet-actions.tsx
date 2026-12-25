import { QueryActions } from "./components/query-actions/query-actions";
import { SelectActions } from "./components/select-actions/select-actions";

import type { QueryActionsProperties } from "./components/query-actions/query-actions";
import type { SelectActionsProperties } from "./components/select-actions/select-actions";
import type { ReactNode } from "react";

// 🔖 Type

/** The button that opens the menu, and what the menu acts on. */
export type FacetActionsProperties =
  | (QueryActionsProperties & { strip: "filter" | "group" | "sort" })
  | (SelectActionsProperties & { strip: "select" });

// 🧩 Component

/**
 * Renders a facet's actions, opened from its name or its row, for Group, Sort, Filter and Select.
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
  return properties.strip === "select" ? (
    <SelectActions {...properties} />
  ) : (
    <QueryActions {...properties} />
  );
}
