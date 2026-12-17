import { UnfoldHorizontal } from "lucide-react";

import { Button } from "@codebase/presentation";

import { useQueryStrip } from "../../../../hooks/use-query-strip/use-query-strip";
import { QUERY_STRIP_FOLDED_CLASS_NAME } from "../../query-strip.constants";

import type { ReactNode } from "react";

// 🔖 Type

/** The strip's title, the facets folded away, and the unfold handler. */
export interface QueryFacetFoldedButtonProperties {
  className?: string;
  /**
   * The names of the facets folded away, which the tooltip lists.
   */
  names: readonly string[];
  onUnfold: () => void;
  /**
   * The strip's title, which names what unfolds.
   */
  title: string;
}

// 🧩 Component

/**
 * Renders the second button of a folded strip, counting the facets folded away, which unfolds the strip when pressed.
 */
export function QueryFacetFoldedButton(
  properties: Readonly<QueryFacetFoldedButtonProperties>,
): ReactNode {
  const { className = "contents", names, onUnfold, title } = properties;

  // 🪝 Hooks
  const { formatFoldCount } = useQueryStrip();

  // 🏗 Setup
  const text = formatFoldCount(names.length);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="query-facet-folded-button"
    >
      <Button
        aria-expanded="false"
        aria-label={`${text}, unfold ${title}`}
        className={QUERY_STRIP_FOLDED_CLASS_NAME}
        onClick={onUnfold}
        size="sm"
        title={names.join(", ")}
        variant="outline"
      >
        <UnfoldHorizontal aria-hidden="true" />
        {text}
      </Button>
    </div>
  );
}
