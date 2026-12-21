import { DisplayStrip } from "./components/display-strip/display-strip";
import { FilterStrip } from "./components/filter-strip/filter-strip";
import { GroupStrip } from "./components/group-strip/group-strip";
import { LayoutStrip } from "./components/layout-strip/layout-strip";
import { PageStrip } from "./components/page-strip/page-strip";
import { SelectStrip } from "./components/select-strip/select-strip";
import { SortStrip } from "./components/sort-strip/sort-strip";
import { ViewStrip } from "./components/view-strip/view-strip";

import type { QueryBarStripProperties } from "./query-bar.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The catalog, the query, how it changes, and what loads a group's filters. */
export interface QueryBarProperties extends QueryBarStripProperties {
  className?: string;
  /**
   * Called with a group's slug when the filter menu opens a group whose
   * filters are absent; the caller fetches them and draws the catalog again.
   */
  onLoadFilters?: ((group: string) => void) | undefined;
  /** How many rows the page strip pages; without it the strip cannot tell the last page. */
  total?: number | undefined;
}

// 🧩 Component

/**
 * Renders the query bar: layout, view, page, select, group, sort, filter and display strips over one controlled query.
 */
export function QueryBar(properties: Readonly<QueryBarProperties>): ReactNode {
  const {
    catalog,
    className = "flex flex-wrap items-center gap-2",
    onChange,
    onLoadFilters,
    total,
    value,
  } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const strip = { catalog, onChange, value };

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="query-bar"
    >
      <LayoutStrip {...strip} />
      <ViewStrip {...strip} />
      <PageStrip
        {...strip}
        total={total}
      />
      <SelectStrip {...strip} />
      <GroupStrip {...strip} />
      <SortStrip {...strip} />
      <FilterStrip
        {...strip}
        onLoadFilters={onLoadFilters}
      />
      <DisplayStrip {...strip} />
    </div>
  );
}
