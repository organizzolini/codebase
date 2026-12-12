import { useSortStrip } from "../../../../../hooks/query-strip/use-sort-strip/use-sort-strip";
import { QueryStripView } from "../../../../controls/query-strip/query-strip-view";

import type { FacetFieldsFragment } from "../../../../../graphql/generated/operations";
import type { LayoutName } from "../../../../../hooks/layouts/use-layout-parameters/layout-names.types";
import type { StripFold } from "../../../../controls/query-strip/query-strip.types";
import type { ReactNode } from "react";

// 🔖 Type

/** Facets and layout; the sorts, columns and metrics are the link's. */
export interface SortStripProperties {
  className?: string;
  facets?: readonly FacetFieldsFragment[] | undefined;
  /** How the strip folds; it does not when absent. */
  fold?: StripFold | undefined;
  layout: LayoutName;
}

// 🧩 Component

/** Renders the Sort button, opening a searchable list to order groups by, with one facet per sort. */
export function SortStrip(
  properties: Readonly<SortStripProperties>,
): ReactNode {
  const { className, facets, fold, layout } = properties;

  // 🪝 Hooks
  const model = useSortStrip({ facets, fold, layout });

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className ?? "contents"}
      data-testid="sort-strip"
    >
      <QueryStripView
        fold={fold}
        model={model}
      />
    </div>
  );
}
