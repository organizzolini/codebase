import { isMetricLayout } from "../../../../../hooks/layouts/use-layout-parameters/layout-names.utilities";
import { useSelectStrip } from "../../../../../hooks/query-strip/use-select-strip/use-select-strip";
import { QueryStripView } from "../../../../controls/query-strip/query-strip-view";

import type { FacetFieldsFragment } from "../../../../../graphql/generated/operations";
import type { LayoutName } from "../../../../../hooks/layouts/use-layout-parameters/layout-names.types";
import type { StripFold } from "../../../../controls/query-strip/query-strip.types";
import type { ReactNode } from "react";

// 🔖 Type

/** Facets and layout; the columns and metrics shown are the link's. */
export interface SelectStripProperties {
  className?: string;
  facets?: readonly FacetFieldsFragment[] | undefined;
  /** How the strip folds; it does not when absent. */
  fold?: StripFold | undefined;
  layout: LayoutName;
}

// 🧩 Component

/** Renders the Select button, opening a searchable list of the table's columns or the charts' metrics, with one facet for each shown. */
export function SelectStrip(
  properties: Readonly<SelectStripProperties>,
): ReactNode {
  const { className, facets, fold, layout } = properties;

  // 🪝 Hooks
  const model = useSelectStrip({ facets, fold, layout });

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (layout !== "table" && !isMetricLayout(layout)) {
    return null;
  }

  // 🎨 Markup
  return (
    <div
      className={className ?? "contents"}
      data-testid="select-strip"
    >
      <QueryStripView
        fold={fold}
        model={model}
      />
    </div>
  );
}
