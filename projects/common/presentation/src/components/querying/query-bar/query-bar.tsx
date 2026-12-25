import { useEffect, useRef as useReference } from "react";

import { ArrangementStrips } from "./components/arrangement-strips/arrangement-strips";
import { SearchBox } from "./components/arrangement-strips/components/filter-strip/components/search-box/search-box";
import { PageStrip } from "./components/page-strip/page-strip";
import { PresentationStrips } from "./components/presentation-strips/presentation-strips";
import { NO_ICONS } from "./query-bar.constants";
import {
  listNamedAttributes,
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
    menus,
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
    menus,
    onChange: (next: QueryState): void => {
      onChange(toRankedQuery(next));
    },
    value,
  };
  const drawn = icons === false ? NO_ICONS : icons;

  // An attribute whose options arrived is answered; one still without may be asked again.
  for (const { discrete, slug } of catalog.attributes) {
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
    for (const attribute of catalog.attributes) {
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
          ways={catalog.search}
        />
      )}
      <PresentationStrips
        {...strip}
        icons={drawn}
      />
      <ArrangementStrips
        {...strip}
        failedAttributes={failedAttributes}
        icons={drawn}
        onCollapseAll={onCollapseAll}
        onExpandAll={onExpandAll}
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
