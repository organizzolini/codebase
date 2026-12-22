import { QueryFailure } from "../numbers-page/components/query-failure/query-failure";
import { toError } from "../numbers-page/numbers-page.utilities";

import type { ErrorComponentProps } from "@tanstack/react-router";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the RouteFailure component: the route's error, and a class name.
 */
export interface RouteFailureProperties extends ErrorComponentProps {
  className?: string;
}

// 🧩 Component

/**
 * Renders why a route's read failed.
 */
export function RouteFailure(
  properties: Readonly<RouteFailureProperties>,
): ReactNode {
  const { className = "flex flex-col gap-4 p-4", error } = properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="route-failure"
    >
      <h1 className="text-xl font-semibold">Something went wrong</h1>
      <QueryFailure error={toError(error)} />
    </div>
  );
}
