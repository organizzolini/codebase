import { EllipsisVertical } from "lucide-react";
import { useEffect, useRef as useReference } from "react";

import { Button } from "../../../../../../ui/button";
import { FacetActions } from "../../facet-actions";

import type { QueryState } from "../../../../../query-link/components/query-language/query-language.types";
import type { Attribute } from "../../../attribute-menu/attribute-menu.types";
import type { QueryFacetSource } from "../../facet-actions.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The row's attribute, and what its facet's actions need. */
export interface RowActionsProperties extends Omit<
  QueryFacetSource,
  "at" | "onRemove"
> {
  attribute: Attribute;
  className?: string | undefined;
  /** The filter the menu edits; none edits those that must all match. */
  either?: string | undefined;
  /** The row's tab stop, which the button shares. */
  tabIndex: number;
}

// 🧩 Component

/**
 * Renders the "⋮" at the end of an attribute menu's row that has a facet, opening that facet's actions. For `renderRowEnd`.
 */
export function RowActions(
  properties: Readonly<RowActionsProperties>,
): ReactNode {
  const { attribute, className, either, tabIndex, ...source } = properties;
  const { index, query, strip } = source;
  const { slug } = attribute;

  // 🪝 Hooks
  const wrapper = useReference<HTMLSpanElement>(null);
  /** The query Remove was chosen on, until the caller's change arrives. */
  const removedFrom = useReference<null | QueryState>(null);

  // 🏗 Setup
  const steps = new Set([slug]);

  for (const step of attribute.groupingSteps ?? []) steps.add(step.slug);

  const places = {
    // A step's slug filters by its ready-made ranges.
    filter: query.filtering?.rules.map(
      ({ either: held, field }) =>
        held === either && (index.ranged.get(field) ?? field) === slug,
    ),
    group: query.grouping?.facets.map((facet) => steps.has(facet)),
    select: query.selecting?.attributes.map((field) => field === slug),
    sort: query.sorting?.facets.map(({ field }) => field === slug),
  };
  const found = places[strip] ?? [];
  const first = found.indexOf(true);
  // Actions on one of several filters would not say which, so none are drawn.
  const isShared = strip === "filter" && first !== found.lastIndexOf(true);
  const at = isShared ? -1 : first;

  // 💪 Handlers

  // ♻️ Lifecycle
  // The button leaves with its facet, so its row takes the focus.
  useEffect(() => {
    if (!removedFrom.current || removedFrom.current === query) return;

    removedFrom.current = null;

    if (at === -1) {
      wrapper.current?.closest<HTMLElement>('[role="treeitem"]')?.focus();
    }
  });

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <span
      ref={wrapper}
      className={className}
      data-testid="row-actions"
    >
      {at === -1 ? null : (
        <FacetActions
          {...source}
          at={at}
          onRemove={() => {
            removedFrom.current = query;
          }}
          trigger={
            <Button
              aria-label={`${attribute.name} options`}
              className="-my-1 size-8 pointer-coarse:size-11"
              size="icon"
              tabIndex={tabIndex}
              variant="ghost"
            >
              <EllipsisVertical aria-hidden="true" />
            </Button>
          }
        />
      )}
    </span>
  );
}
