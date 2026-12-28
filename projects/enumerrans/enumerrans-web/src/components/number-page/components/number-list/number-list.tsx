import { NumberLink } from "../../../number-link/number-link";

import type { ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the NumberList component.
 */
export interface NumberListProperties {
  className?: string;
  values: readonly number[];
}

// 🧩 Component

/**
 * Renders numbers as a row of links.
 */
export function NumberList(
  properties: Readonly<NumberListProperties>,
): ReactNode {
  const { className, values } = properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="number-list"
    >
      <ul className="flex flex-wrap gap-1">
        {values.map((value) => (
          <li key={value}>
            <NumberLink value={value} />
          </li>
        ))}
      </ul>
    </div>
  );
}
