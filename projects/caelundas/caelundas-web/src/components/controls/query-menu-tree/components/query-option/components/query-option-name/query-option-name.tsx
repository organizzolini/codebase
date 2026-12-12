import type { ReactNode } from "react";

// 🔖 Type

/**
 * The name an option shows.
 */
export interface QueryOptionNameProperties {
  className?: string;
  name: string;
}

// 🧩 Component

/**
 * Renders an option's name, which truncates before anything beside it does.
 */
export function QueryOptionName(
  properties: Readonly<QueryOptionNameProperties>,
): ReactNode {
  const { className = "min-w-0 truncate", name } = properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <span
      className={className}
      data-testid="query-option-name"
    >
      {name}
    </span>
  );
}
