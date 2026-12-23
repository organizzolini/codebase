import { QueryFailure } from "@codebase/presentation";

import {
  describeFailure,
  toError,
} from "../numbers-page/numbers-page.utilities";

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
  const failure = toError(error);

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
      <QueryFailure
        error={failure}
        title="The numbers could not be read"
        {...describeFailure(failure)}
      />
    </div>
  );
}
