import { Button } from "../../../../../../../../ui/button";
import { useAttributeIndex } from "../../../../../attribute-menu/components/attribute-index/hooks/use-attribute-index/use-attribute-index";
import { useValueComparisons } from "../../../../../attribute-menu/components/value-panel/hooks/use-value-comparisons/use-value-comparisons";
import { useFacetName } from "../../../../../facet-actions/components/facet-name/hooks/use-facet-name/use-facet-name";

import type { QueryState } from "../../../../../../../query-link/components/query-language/query-language.types";
import type { AttributeIndex } from "../../../../../attribute-menu/attribute-menu.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The "or" edited, and the way back. */
export interface ScopeNoticeProperties {
  className?: string | undefined;
  either: string;
  index: AttributeIndex;
  onEnd: () => void;
  query: QueryState;
}

// 🧩 Component

/**
 * Renders that one "or" filter alone is edited, naming its parts, with a way back to all filters.
 */
export function ScopeNotice(
  properties: Readonly<ScopeNoticeProperties>,
): ReactNode {
  const {
    className = "flex flex-wrap items-center gap-2 px-3 text-sm",
    either,
    index,
    onEnd,
    query,
  } = properties;
  const { isPickedRule } = useAttributeIndex();
  const { toFacetName } = useFacetName();
  const { listComparisons } = useValueComparisons();
  const names: string[] = [];

  for (const [at, rule] of (query.filtering?.rules ?? []).entries()) {
    if (rule.either === either) {
      names.push(
        toFacetName(index, query, {
          at,
          isPickedRule,
          listComparisons,
          strip: "filter",
        }).name,
      );
    }
  }

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="scope-notice"
    >
      <strong className="text-primary">Matches any of these</strong>
      <span className="text-muted-foreground min-w-0 break-words">
        {names.join(" or ")}
      </span>
      <Button
        className="ms-auto min-h-11"
        onClick={(event) => {
          // The button leaves with the scope, so the search box takes over.
          event.currentTarget
            .closest('[data-testid="sheet-attributes"]')
            ?.querySelector<HTMLElement>('[role="combobox"]')
            ?.focus();
          onEnd();
        }}
        variant="outline"
      >
        All filters
      </Button>
    </div>
  );
}
