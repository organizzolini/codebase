import { useDisplayStrip } from "../../../../../hooks/query-strip/use-display-strip/use-display-strip";
import { QueryStripView } from "../../../../controls/query-strip/query-strip-view";

import type { LayoutName } from "../../../../../hooks/layouts/use-layout-parameters/layout-names.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The layout shown, which decides whether the comparison is offered. */
export interface DisplayStripProperties {
  className?: string;
  layout: LayoutName;
}

// 🧩 Component

/** Renders the Display button, opening a searchable tree of how the calendar looks, with one facet naming the symbols drawn. */
export function DisplayStrip(
  properties: Readonly<DisplayStripProperties>,
): ReactNode {
  const { className, layout } = properties;

  // 🪝 Hooks
  const model = useDisplayStrip({ layout });

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="display-strip"
    >
      <QueryStripView model={model} />
    </div>
  );
}
