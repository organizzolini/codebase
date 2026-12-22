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
  /**
   * The strip the button unfolds, which its accessible name says.
   */
  title: string;
}

// 🧩 Component

/**
 * Renders a folded strip's second button, counting the facets folded away, which unfolds the strip.
 */
export function QueryFacetFoldedButton(
  properties: Readonly<QueryFacetFoldedButtonProperties>,
): ReactNode {
  const { names, onUnfold, title } = properties;

  // 🏗 Setup
  const count = `${names.length} ${names.length === 1 ? "facet" : "facets"}`;

  // 🎨 Markup
  return (
    <div
      className="contents"
      data-testid="query-facet-folded-button"
    >
      <Button
        aria-expanded="false"
        aria-label={`${count}, unfold ${title}`}
        className="rounded-l-none rounded-r-lg border-l-0"
        onClick={onUnfold}
        size="sm"
        title={names.join(", ")}
        variant="outline"
      >
        <UnfoldHorizontal aria-hidden="true" />
        {count}
      </Button>
    </div>
  );
}
