import { Link } from "@tanstack/react-router";

import type { ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the DefaultsLink component.
 */
export interface DefaultsLinkProperties {
  className?: string;
}

// 🧩 Component

/**
 * Renders the way back to the query a link that names nothing shows.
 */
export function DefaultsLink(
  properties: Readonly<DefaultsLinkProperties>,
): ReactNode {
  // No box of its own, so that the link sits beside what follows it.
  const { className = "contents" } = properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="defaults-link"
    >
      {/* An empty link reads as the defaults. */}
      <Link
        search={{}}
        to="."
      >
        Back to the defaults
      </Link>
    </div>
  );
}
