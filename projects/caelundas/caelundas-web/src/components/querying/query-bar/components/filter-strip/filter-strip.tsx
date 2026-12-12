import { useFilterStrip } from "../../../../../hooks/filter-strip/use-filter-strip/use-filter-strip";
import { QueryStripView } from "../../../../controls/query-strip/query-strip-view";

import type { FacetFieldsFragment } from "../../../../../graphql/generated/operations";
import type { LayoutName } from "../../../../../hooks/layouts/use-layout-parameters/layout-names.types";
import type { StripFold } from "../../../../controls/query-strip/query-strip.types";
import type { ResolvedView } from "../view-strip/components/views/views.types";
import type { EventFilterQuery } from "./components/event-filter-model/event-filters.types";
import type { FilterDateRange } from "./filter-strip.types";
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
  const { className, date, effectiveFilter, facets, fold, layout, views } =
    properties;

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
      className={className ?? "contents"}
      data-testid="filter-strip"
    >
      <QueryStripView
        fold={fold}
        model={model}
      />
    </div>
  );
}
