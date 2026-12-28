import { QueryFailure, toError } from "@codebase/presentation";

import { useNumbersFailure } from "../numbers-page/hooks/use-numbers-failure/use-numbers-failure";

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
  const { describeFailure } = useNumbersFailure();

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
