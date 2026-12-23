import { useEffect, useRef as useReference } from "react";

import { DisplayStrip } from "./components/display-strip/display-strip";
import { SearchBox } from "./components/filter-strip/components/search-box/search-box";
import { FilterStrip } from "./components/filter-strip/filter-strip";
import { GroupStrip } from "./components/group-strip/group-strip";
import { LayoutStrip } from "./components/layout-strip/layout-strip";
import { PageStrip } from "./components/page-strip/page-strip";
import { SelectStrip } from "./components/select-strip/select-strip";
import { SortStrip } from "./components/sort-strip/sort-strip";
import { ViewStrip } from "./components/view-strip/view-strip";
import { NO_ICONS } from "./query-bar.constants";
import {
  listNamedGroups,
  noteFailures,
  toRankedQuery,
} from "./query-bar.utilities";

import type {
  QueryBarIcons,
  QueryBarStripProperties,
  QueryState,
} from "./query-bar.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The catalog, the query, its changes and filter loading. */
export interface QueryBarProperties extends Omit<
  QueryBarStripProperties,
  "icon"
> {
  /**
   * Groups whose filters failed to load; drop one as it is asked for again.
   */
  failedGroups?: readonly string[] | undefined;
  /**
   * Replaces the openers' icons, or draws none when false.
   */
  icons?: false | QueryBarIcons | undefined;
  /**
   * Closes every heading of a grouping level, counted from 0.
   */
  onCollapseAll?: ((level: number) => void) | undefined;
  /**
   * Opens every drawn heading of a grouping level, counted from 0.
   */
  onExpandAll?: ((level: number) => void) | undefined;
  /**
   * Called when a group's filters are needed and absent;
   * the caller fetches them and redraws the catalog.
   */
  onLoadFilters?: ((group: string) => void) | undefined;
  /** How many rows the page strip pages; without it the strip cannot tell the last page. */
  total?: number | undefined;
}

// 🧩 Component

/**
 * Renders the query bar: a search box, then layout, display, view, select, group, sort, filter and page strips over one query.
 */
export function QueryBar(properties: Readonly<QueryBarProperties>): ReactNode {
  const {
    catalog,
    className = "flex flex-wrap items-center gap-2",
    failedGroups = [],
    icons,
    onChange,
    onCollapseAll,
    onExpandAll,
    onLoadFilters,
    total,
    value,
  } = properties;

  // 🪝 Hooks
  const requested = useReference(new Set<string>());
  const lastFailed = useReference<readonly string[]>([]);

  // 🏗 Setup
  // Every strip's change passes here, so relevance never outlives its scores.
  const strip = {
    catalog,
    onChange: (next: QueryState): void => {
      onChange(toRankedQuery(next));
    },
    value,
  };
  const drawn = icons === false ? NO_ICONS : icons;

  // A group whose filters arrived is answered; one still without may be asked again.
  for (const { discrete, slug } of catalog.attributes) {
    if (discrete?.options !== undefined) {
      requested.current.delete(slug);
    }
  }

  noteFailures(requested.current, lastFailed.current, failedGroups);
  lastFailed.current = failedGroups;

  // 💪 Handlers
  // Once per group: asking again while the first answer is awaited helps no one.
  const handleLoadFilters = (slug: string): void => {
    // Only a group of the catalog's, still without filters, is asked for.
    for (const attribute of catalog.attributes) {
      if (
        attribute.slug === slug &&
        attribute.discrete !== undefined &&
        attribute.discrete.options === undefined &&
        !requested.current.has(slug)
      ) {
        requested.current.add(slug);
        onLoadFilters?.(slug);
      }
    }
  };

  // ♻️ Lifecycle
  // A shared link names filters, whose names need their group loaded.
  // A failed group waits for a press, so a failing API cannot cause a loop.
  useEffect(() => {
    for (const slug of listNamedGroups(value)) {
      if (!failedGroups.includes(slug)) {
        handleLoadFilters(slug);
      }
    }
  });

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="query-bar"
    >
      {catalog.search === undefined ? null : (
        <SearchBox
          {...strip}
          field={catalog.search}
        />
      )}
      <LayoutStrip
        {...strip}
        icon={drawn?.layout}
      />
      <DisplayStrip
        {...strip}
        icon={drawn?.display}
      />
      <ViewStrip
        {...strip}
        icon={drawn?.view}
      />
      <SelectStrip
        {...strip}
        icon={drawn?.select}
      />
      <GroupStrip
        {...strip}
        failedGroups={failedGroups}
        icon={drawn?.group}
        onCollapseAll={onCollapseAll}
        onExpandAll={onExpandAll}
        onLoadFilters={handleLoadFilters}
      />
      <SortStrip
        {...strip}
        icon={drawn?.sort}
      />
      <FilterStrip
        {...strip}
        failedGroups={failedGroups}
        icon={drawn?.filter}
        onLoadFilters={handleLoadFilters}
      />
      <PageStrip
        {...strip}
        icon={drawn?.page}
        total={total}
      />
    </div>
  );
}
