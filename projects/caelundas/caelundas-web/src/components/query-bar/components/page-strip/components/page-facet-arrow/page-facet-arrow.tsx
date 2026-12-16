import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@codebase/presentation";

import type { ReactNode } from "react";

// 🔖 Type

/** Which way the arrow steps, and what a press does. */
export interface PageFacetArrowProperties {
  className?: string;
  direction: "next" | "previous";
  /**
   * Steps the page; absent at the end of the list, where the arrow stays drawn but does nothing.
   */
  onStep?: (() => void) | undefined;
}

// 🧩 Component

/**
 * Renders an arrow that steps the page; at the end it is `aria-disabled`, at full strength with a pointer cursor.
 */
export function PageFacetArrow(
  properties: Readonly<PageFacetArrowProperties>,
): ReactNode {
  const { className = "contents", direction, onStep } = properties;
  const Icon = direction === "next" ? ChevronRight : ChevronLeft;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-facet-part=""
      data-testid="page-facet-arrow"
    >
      <Button
        aria-disabled={onStep === undefined ? true : undefined}
        aria-label={direction === "next" ? "Next page" : "Previous page"}
        className="cursor-pointer"
        onClick={onStep}
        size="icon-sm"
        variant="outline"
      >
        <Icon aria-hidden="true" />
      </Button>
    </div>
  );
}
