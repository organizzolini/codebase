import { QueryStripView } from "../../../query-strip/query-strip-view";

import { useLayoutStrip } from "./hooks/use-layout-strip/use-layout-strip";

import type { LayoutName } from "../../../../../layouts/hooks/use-layout-parameters/layout-names.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The layout shown. */
export interface LayoutStripProperties {
  className?: string;
  layout: LayoutName;
}

// 🧩 Component

/** Renders the Layout button, opening a searchable tree of the layouts, with one facet naming the one shown. */
export function LayoutStrip(
  properties: Readonly<LayoutStripProperties>,
): ReactNode {
  const { className, layout } = properties;

  // 🪝 Hooks
  const model = useLayoutStrip({ layout });

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="layout-strip"
    >
      <QueryStripView model={model} />
    </div>
  );
}
