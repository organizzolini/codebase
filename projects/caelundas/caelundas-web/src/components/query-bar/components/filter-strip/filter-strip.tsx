import { QueryStripView } from "../query-strip/query-strip-view";

import { useFilterStrip } from "./hooks/use-filter-strip/use-filter-strip";

import type { FacetFieldsFragment } from "../../../../graphql/generated/operations";
import type { LayoutName } from "../layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
import type { ResolvedView } from "../layout-strips/components/view-strip/view-strip.types";
import type { StripFold } from "../query-strip/query-strip.types";
import type { FilterDateRange } from "./filter-strip.types";
import type { EventFilterQuery } from "./hooks/use-filter-query/event-filters.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The facets, layout, opening filter and views. */
export interface FilterStripProperties {
  className?: string;
  /** The days the layout shows, drawn as the date range facet. */
  date?: FilterDateRange | undefined;
  /** What a link naming no filter stands for. */
  effectiveFilter?: EventFilterQuery | undefined;
  facets: readonly FacetFieldsFragment[];
  /** How the strip folds; it does not when absent. */
  fold?: StripFold | undefined;
  layout: LayoutName;
  /** The named filters, whose default one the calendar opens on. */
  views?: readonly ResolvedView[];
}

// 🧩 Component

/**
 * Renders the Filter button, opening a tree of values to tick, with one facet per rule.
 */
export function FilterStrip(
  properties: Readonly<FilterStripProperties>,
): ReactNode {
  const {
    className = "contents",
    date,
    effectiveFilter,
    facets,
    fold,
    layout,
    views,
  } = properties;

  // 🪝 Hooks
  const model = useFilterStrip({
    date,
    effectiveFilter,
    facets,
    fold,
    layout,
    views,
  });

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="filter-strip"
    >
      <QueryStripView
        fold={fold}
        model={model}
      />
    </div>
  );
}
