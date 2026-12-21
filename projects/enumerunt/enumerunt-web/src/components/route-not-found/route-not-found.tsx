import { Link } from "@tanstack/react-router";

import { DEFAULT_LAYOUT } from "../numbers-page/numbers-page.constants";

import type { ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the RouteNotFound component: what is missing, and a class name.
 */
export interface RouteNotFoundProperties {
  className?: string;
  message: string;
}

// 🧩 Component

/**
 * Renders a not-found page: what is missing, and the way back to the list.
 */
export function RouteNotFound(
  properties: Readonly<RouteNotFoundProperties>,
): ReactNode {
  const { className, message } = properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="route-not-found"
    >
      <h1 className="text-xl font-semibold">Not found</h1>
      <p>{message}</p>
      <Link
        search={{ display: [], layout: DEFAULT_LAYOUT }}
        to="/"
      >
        Back to the list
      </Link>
    </div>
  );
}
