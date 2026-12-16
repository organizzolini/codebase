import { useViews } from "../../../../../hooks/query-strip/use-view-strip/hooks/use-views/use-views";
import { useViewStrip } from "../../../../../hooks/query-strip/use-view-strip/use-view-strip";
import { QueryStripView } from "../../../../controls/query-strip/query-strip-view";

import type { FacetFieldsFragment } from "../../../../../graphql/generated/operations";
import type { EventFilterQuery } from "../filter-strip/components/event-filter-model/event-filters.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The facets and the opening filter.
 */
export interface ViewStripProperties {
  className?: string;
  /** What a link naming no filter stands for. */
  effectiveFilter?: EventFilterQuery | undefined;
  facets: readonly FacetFieldsFragment[];
}

// 🧩 Component

/** Renders the View button, opening a searchable list of views, with one facet naming the view the link matches, else Custom. */
export function ViewStrip(
  properties: Readonly<ViewStripProperties>,
): ReactNode {
  const { className, effectiveFilter, facets } = properties;

  // 🪝 Hooks
  // The views resolve here, not in useViewStrip, to keep its call stacks shallow.
  const views = useViews({ facets });
  const model = useViewStrip({ ...views, effectiveFilter, facets });

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="view-strip"
    >
      <QueryStripView model={model} />
    </div>
  );
}
