import { QueryStripView } from "../../../query-strip/query-strip-view";

import { useViewStrip } from "./hooks/use-view-strip/use-view-strip";
import { VIEWS } from "./view-strip.constants";

import type { ReactNode } from "react";

// 🔖 Type

/**
 * Styling for the View strip container.
 */
export interface ViewStripProperties {
  className?: string;
}

// 🧩 Component

/** Renders the View button, opening a searchable list of view links, with one facet naming the view the link matches, else Custom. */
export function ViewStrip(
  properties: Readonly<ViewStripProperties>,
): ReactNode {
  const { className } = properties;

  // 🪝 Hooks
  const model = useViewStrip({ views: VIEWS });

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
