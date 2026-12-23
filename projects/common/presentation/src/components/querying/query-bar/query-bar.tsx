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
import { listAttributes, toRankedQuery } from "./query-bar.utilities";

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
  "facets" | "icon"
> {
  /**
   * Attributes whose options failed to load; drop one as it is asked for again.
   */
  failedAttributes?: readonly string[] | undefined;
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
   * Called when an attribute's options are needed and absent;
   * the caller fetches them and redraws the catalog.
   */
  onLoadOptions?: ((attribute: string) => void) | undefined;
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
    failedAttributes = [],
    icons,
    onChange,
    onCollapseAll,
    onExpandAll,
    onLoadOptions,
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
  const attributes = listAttributes(catalog.attributes);

  // An attribute whose options arrived is answered; one still without may be asked again.
  for (const { discrete, slug } of attributes) {
    if (discrete?.options !== undefined) {
      requested.current.delete(slug);
    }
  }

  noteFailures(requested.current, lastFailed.current, failedAttributes);
  lastFailed.current = failedAttributes;

  // 💪 Handlers
  // Once per attribute: asking again while the first answer is awaited helps no one.
  const handleLoadOptions = (slug: string): void => {
    // Only an attribute of the catalog's, still without options, is asked for.
    for (const attribute of attributes) {
      if (
        attribute.slug === slug &&
        attribute.discrete !== undefined &&
        attribute.discrete.options === undefined &&
        !requested.current.has(slug)
      ) {
        requested.current.add(slug);
        onLoadOptions?.(slug);
      }
    }
  };

  // ♻️ Lifecycle
  // A shared link names filters, whose names need their options loaded.
  // A failed attribute waits for a press, so a failing API cannot cause a loop.
  useEffect(() => {
    for (const slug of listNamedAttributes(value)) {
      if (!failedAttributes.includes(slug)) {
        handleLoadOptions(slug);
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
        failedAttributes={failedAttributes}
        icon={drawn?.group}
        onCollapseAll={onCollapseAll}
        onExpandAll={onExpandAll}
        onLoadOptions={handleLoadOptions}
      />
      <SortStrip
        {...strip}
        icon={drawn?.sort}
      />
      <FilterStrip
        {...strip}
        failedAttributes={failedAttributes}
        icon={drawn?.filter}
        onLoadOptions={handleLoadOptions}
      />
      <PageStrip
        {...strip}
        icon={drawn?.page}
        total={total}
      />
    </div>
  );
}

// 🔏 Private Functions

/** The attributes a query names options of, whose names need loading. */
function listNamedAttributes(value: QueryState): string[] {
  const named = new Set<string>();

  for (const reference of value.grouping?.filters ?? []) {
    named.add(reference.slice(0, reference.indexOf("/")));
  }

  for (const rule of value.filtering?.rules ?? []) {
    if (rule.operator === "IS" && rule.values.length > 0) {
      named.add(rule.field);
    }
  }

  return [...named];
}

/** An attribute newly failed may be asked again; one no longer listed has been. */
function noteFailures(
  requested: Set<string>,
  before: readonly string[],
  after: readonly string[],
): void {
  for (const slug of after) {
    if (!before.includes(slug)) {
      requested.delete(slug);
    }
  }

  for (const slug of before) {
    if (!after.includes(slug)) {
      requested.add(slug);
    }
  }
}
