import { useEffect, useRef as useReference } from "react";

import { DisplayStrip } from "./components/display-strip/display-strip";
import { FilterStrip } from "./components/filter-strip/filter-strip";
import { GroupStrip } from "./components/group-strip/group-strip";
import { LayoutStrip } from "./components/layout-strip/layout-strip";
import { PageStrip } from "./components/page-strip/page-strip";
import { SelectStrip } from "./components/select-strip/select-strip";
import { SortStrip } from "./components/sort-strip/sort-strip";
import { ViewStrip } from "./components/view-strip/view-strip";
import { NO_ICONS } from "./query-bar.constants";
import {
  listGroups,
  listNamedGroups,
  noteFailures,
  toFindGroup,
} from "./query-bar.utilities";

import type { QueryBarIcons, QueryBarStripProperties } from "./query-bar.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The catalog, the query, its changes and filter loading. */
export interface QueryBarProperties extends Omit<
  QueryBarStripProperties,
  "facets" | "icon"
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
 * Renders the query bar: layout, display, view, select, group, sort, filter and page strips over one controlled query.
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
  const strip = { catalog, onChange, value };
  const drawn = icons === false ? NO_ICONS : icons;
  const groups = listGroups(catalog.groups);
  const findGroup = toFindGroup(groups);

  // A group whose filters arrived is answered; one still without may be asked again.
  for (const group of groups) {
    if (group.filters !== undefined) {
      requested.current.delete(group.slug);
    }
  }

  noteFailures(requested.current, lastFailed.current, failedGroups);
  lastFailed.current = failedGroups;

  // 💪 Handlers
  // Once per group: asking again while the first answer is awaited helps no one.
  const handleLoadFilters = (slug: string): void => {
    // Only a group of the catalog's, still without filters, is asked for.
    for (const group of groups) {
      if (
        group.slug === slug &&
        group.filters === undefined &&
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
    for (const slug of listNamedGroups(value, findGroup)) {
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
