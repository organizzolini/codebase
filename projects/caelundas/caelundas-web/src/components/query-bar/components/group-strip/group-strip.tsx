import { QueryStripView } from "../query-strip/query-strip-view";

import { useGroupStrip } from "./hooks/use-group-strip/use-group-strip";

import type { FacetFieldsFragment } from "../../../../graphql/generated/operations";
import type { EventFilterQuery } from "../filter-strip/hooks/use-filter-query/event-filters.types";
import type { LayoutName } from "../layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
import type { StripFold } from "../query-strip/query-strip.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The data's facets and layout; the grouping is the link's.
 */
export interface GroupStripProperties {
  className?: string;
  /** The filter the calendar opens on, which a link naming none stands for. */
  effectiveFilter?: EventFilterQuery | undefined;
  facets: readonly FacetFieldsFragment[];
  /** How the strip folds; it does not when absent. */
  fold?: StripFold | undefined;
  layout: LayoutName;
}

// 🧩 Component

/** Renders the Group button, opening a searchable list to group by, with one facet per run of levels. */
export function GroupStrip(
  properties: Readonly<GroupStripProperties>,
): ReactNode {
  const {
    className = "contents",
    effectiveFilter,
    facets,
    fold,
    layout,
  } = properties;

  // 🪝 Hooks
  const model = useGroupStrip({ effectiveFilter, facets, fold, layout });

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="group-strip"
    >
      <QueryStripView
        fold={fold}
        model={model}
      />
    </div>
  );
}
