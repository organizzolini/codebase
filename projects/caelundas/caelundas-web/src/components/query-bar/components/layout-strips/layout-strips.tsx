import { DisplayStrip } from "./components/display-strip/display-strip";
import { LayoutStrip } from "./components/layout-strip/layout-strip";
import { PageStrip } from "./components/page-strip/page-strip";
import { ViewStrip } from "./components/view-strip/view-strip";

import type { FacetFieldsFragment } from "../../../../graphql/generated/operations";
import type { PageData } from "../../../calendar-frame/events-api.types";
import type { EventFilterQuery } from "../filter-strip/hooks/use-filter-query/event-filters.types";
import type { LayoutName } from "./components/layout-strip/hooks/use-layout-parameters/layout-names.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Active layout, saved-view facets, and page placement for fixed strips.
 */
export interface LayoutStripsProperties {
  className?: string;
  effectiveFilter?: EventFilterQuery | undefined;
  facets?: readonly FacetFieldsFragment[];
  layout?: LayoutName;
  page?: null | PageData | undefined;
}

// 🧩 Component

/**
 * Renders the leading Layout, Display, View, and Page strips of the query bar.
 */
export function LayoutStrips(
  properties: Readonly<LayoutStripsProperties>,
): ReactNode {
  const {
    className,
    effectiveFilter,
    facets = [],
    layout = "month",
    page,
  } = properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="layout-strips"
    >
      <LayoutStrip
        className="contents"
        layout={layout}
      />
      <DisplayStrip
        className="contents"
        layout={layout}
      />
      <ViewStrip
        className="contents"
        effectiveFilter={effectiveFilter}
        facets={facets}
      />
      <PageStrip
        className="contents"
        layout={layout}
        page={page}
      />
    </div>
  );
}
