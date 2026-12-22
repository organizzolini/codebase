import { UnfoldHorizontal } from "lucide-react";

import { Button } from "../../../../ui/button";

import type { ReactNode } from "react";

// 🔖 Type

/** The facets folded away, and how to unfold them. */
export interface QueryFacetFoldedButtonProperties {
  /**
   * Listed by the tooltip and counted by the button.
   */
  names: readonly string[];
  onUnfold: () => void;
}

// 🧩 Component

/**
 * Renders a folded strip's second button, counting the facets folded away, which unfolds the strip.
 */
export function QueryFacetFoldedButton(
  properties: Readonly<QueryFacetFoldedButtonProperties>,
): ReactNode {
  const { names, onUnfold } = properties;

  // 🎨 Markup
  return (
    <div
      className="contents"
      data-testid="query-facet-folded-button"
    >
      <Button
        aria-expanded="false"
        className="rounded-l-none rounded-r-lg border-l-0"
        onClick={onUnfold}
        size="sm"
        title={names.join(", ")}
        variant="outline"
      >
        <UnfoldHorizontal aria-hidden="true" />
        {`${names.length} ${names.length === 1 ? "facet" : "facets"}`}
      </Button>
    </div>
  );
}
