import { Button } from "@codebase/presentation";

import type { QueryFacetSegmentModel } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🔖 Type

/** The strip's segment that steps the setting. */
export interface DialStepProperties {
  className?: string;
  step: QueryFacetSegmentModel | undefined;
}

// 🧩 Component

/**
 * Renders one step of a camera setting, disabled at its end.
 */
export function DialStep(properties: Readonly<DialStepProperties>): ReactNode {
  const { className, step } = properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="dial-step"
    >
      <Button
        aria-label={step?.label}
        className="size-11"
        disabled={step?.onPress === undefined}
        onClick={step?.onPress}
        variant="ghost"
      >
        {step?.icon}
      </Button>
    </div>
  );
}
