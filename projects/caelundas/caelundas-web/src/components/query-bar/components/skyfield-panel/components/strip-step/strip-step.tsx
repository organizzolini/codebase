import { Button } from "@codebase/presentation";

import type { QueryFacetSegmentModel } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🔖 Type

/** The strip's segment drawn, and how loudly. */
export interface StripStepProperties {
  className?: string;
  step: QueryFacetSegmentModel | undefined;
  variant?: "ghost" | "outline";
}

// 🧩 Component

/**
 * Renders one of a strip's buttons, disabled when it has nowhere to go.
 */
export function StripStep(
  properties: Readonly<StripStepProperties>,
): ReactNode {
  const { className, step, variant = "ghost" } = properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="strip-step"
    >
      <Button
        aria-label={step?.label}
        className="size-11"
        disabled={step?.onPress === undefined}
        onClick={step?.onPress}
        variant={variant}
      >
        {step?.icon}
      </Button>
    </div>
  );
}
