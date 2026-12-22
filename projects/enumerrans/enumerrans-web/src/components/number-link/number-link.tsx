import { Link } from "@tanstack/react-router";

import type { ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the NumberLink component.
 */
export interface NumberLinkProperties {
  className?: string;
  value: number;
}

// 🧩 Component

/**
 * Renders a number in a box, linking to its page, so it reads apart from attribute values.
 */
export function NumberLink(
  properties: Readonly<NumberLinkProperties>,
): ReactNode {
  const { className = "contents", value } = properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="number-link"
    >
      <Link
        className="bg-background hover:bg-accent inline-block rounded-md border px-1.5 py-0.5 font-bold tabular-nums"
        params={{ value: String(value) }}
        to="/numbers/$value"
      >
        {value}
      </Link>
    </div>
  );
}
