import { COUNT_BADGE_CLASS_NAME } from "../../../../hooks/use-query-menu-tree/hooks/use-node-menu/use-node-menu.constants";

import type { ReactNode } from "react";

// 🔖 Type

/**
 * The counts an option shows at its right.
 */
export interface QueryOptionCountsProperties {
  className?: string;
  /**
   * What the text counts, for a screen reader; the text itself when absent.
   */
  label?: string | undefined;
  /**
   * The counts as written, such as 3/12 picked or 1-50 of rows; nothing is drawn when absent.
   */
  text?: string | undefined;
}

// 🧩 Component

/**
 * Renders the small muted pill counting what lies beneath an option, or the rows a page holds.
 */
export function QueryOptionCounts(
  properties: Readonly<QueryOptionCountsProperties>,
): ReactNode {
  const { className = COUNT_BADGE_CLASS_NAME, label, text } = properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (text === undefined || text === "") {
    return null;
  }

  // 🎨 Markup
  return (
    <span
      aria-label={label ?? text}
      className={className}
      data-slot="branch-count"
      data-testid="query-option-counts"
    >
      {text}
    </span>
  );
}
