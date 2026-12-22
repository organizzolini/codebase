import { RouteNotFound } from "../route-not-found/route-not-found";

import type { ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the RootNotFound component: a class name.
 */
export interface RootNotFoundProperties {
  className?: string;
}

// 🧩 Component

/**
 * Renders the not-found page for a path no route serves.
 */
export function RootNotFound(
  properties: Readonly<RootNotFoundProperties>,
): ReactNode {
  const { className } = properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="root-not-found"
    >
      <RouteNotFound
        className="flex flex-col gap-4 p-4"
        message="This page does not exist."
      />
    </div>
  );
}
