import { useId } from "react";

import { Button } from "@codebase/presentation";

import { LayoutSkeleton } from "../../../../../layouts-skeleton/components/layout-skeleton/layout-skeleton";

import type { MetricLayoutName } from "../../../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Why the layout is not drawn, and what to do about it.
 */
export interface MetricsPendingProperties {
  className?: string;
  error: Error | undefined;
  isLoading: boolean;
  layout: MetricLayoutName;
  onRetry: () => void;
}

// 🧩 Component

/**
 * Renders the skeleton of the layout it names while the catalog loads, or why it could not be read, with a retry.
 */
export function MetricsPending(
  properties: Readonly<MetricsPendingProperties>,
): ReactNode {
  const { className, error, isLoading, layout, onRetry } = properties;

  // 🪝 Hooks
  const labelId = useId();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (isLoading) {
    // Named by the skeleton's own announcement, which it does not repeat.
    return (
      <div
        aria-busy="true"
        aria-labelledby={labelId}
        className={className}
        data-testid="metrics-pending"
        role="region"
      >
        <LayoutSkeleton
          labelId={labelId}
          layout={layout}
        />
      </div>
    );
  }

  // 🎨 Markup
  return (
    <div
      aria-busy="false"
      className={className}
      data-testid="metrics-pending"
    >
      <div
        className="flex flex-col items-start gap-2 p-4"
        role="alert"
      >
        <p>{error?.message}</p>
        <Button
          onClick={onRetry}
          size="sm"
          variant="outline"
        >
          Retry
        </Button>
      </div>
    </div>
  );
}
