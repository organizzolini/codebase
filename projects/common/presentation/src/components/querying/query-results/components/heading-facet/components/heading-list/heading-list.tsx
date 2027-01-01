import { Fragment, useEffect } from "react";

import { useQuerySlices } from "../../../../../query-link/hooks/use-query-slices/use-query-slices";
import { toPathKey } from "../../../../../query-link/query-link.utilities";
import { FacetFooter } from "../../../facet-footer/facet-footer";
import { ResultCards } from "../../../result-cards/result-cards";
import { HeadingItem } from "../heading-item/heading-item";

import { HeadingLead } from "./components/heading-lead/heading-lead";
import { useHeadingEntries } from "./hooks/use-heading-entries/use-heading-entries";

import type { UseQueryReadResult } from "../../../../hooks/use-query-read/use-query-read.types";
import type {
  QueryFacetAnswer,
  QueryResultsSettings,
} from "../../../../query-results.types";
import type { OpenedFacet } from "./heading-list.types";
import type { ReactElement, ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the HeadingList component.
 */
export interface HeadingListProperties<TRow> {
  className?: string | undefined;
  /** The slugs of the headings opened to reach this facet. */
  path: readonly string[];
  /** The facet's headings, as far as they are read. */
  reading: UseQueryReadResult<QueryFacetAnswer>;
  /** Draws what an open heading holds. */
  renderOpen: (facet: OpenedFacet) => null | ReactElement;
  settings: QueryResultsSettings<TRow>;
  /** The name of the heading opened to reach this facet. */
  title: string;
}

// 🧩 Component

/**
 * Renders the headings read, noting which are drawn, and what ends the facet.
 */
export function HeadingList<TRow>(
  properties: Readonly<HeadingListProperties<TRow>>,
): ReactNode {
  const {
    className = "flex flex-col gap-2",
    path,
    reading,
    renderOpen,
    settings,
    title,
  } = properties;
  const { columnCount, layout, metrics, onChange, results, value } = settings;
  const { data, error, isLoading, retry, total } = reading;
  const { drawn } = results;

  // 🪝 Hooks
  const { withOpen } = useQuerySlices();
  const { toHeadingEntries } = useHeadingEntries();

  // 🏗 Setup
  // A failed page draws no headings of the last one.
  const read = error === undefined ? data?.headings : undefined;
  const headings = toHeadingEntries(read, { onChange, path, value }, withOpen);
  const items = headings.map((entry) => ({
    key: toPathKey(entry.path),
    node: (
      <HeadingItem
        attributes={settings.attributes}
        columnCount={columnCount}
        depth={path.length}
        heading={entry.heading}
        icon={settings.renderIcon?.(entry.heading, entry.path)}
        isOpen={entry.isOpen}
        layout={layout}
        metrics={metrics}
        onOpenChange={entry.onOpenChange}
        pathKey={toPathKey(entry.path)}
        renderName={settings.renderName}
        renderOpen={() => {
          const lead = settings.renderLead?.(entry.heading);

          return (
            <>
              {lead && layout === "table" ? (
                <HeadingLead
                  columnCount={columnCount}
                  depth={path.length}
                >
                  {lead}
                </HeadingLead>
              ) : (
                lead
              )}
              {renderOpen({ path: entry.path, title: entry.heading.name })}
            </>
          );
        }}
        renderProperties={settings.renderProperties}
      />
    ),
  }));
  const footer = (
    <FacetFooter
      error={error}
      holds="headings"
      isLoading={isLoading}
      onRetry={retry}
      path={path}
      settings={settings}
      title={title}
      total={total}
      isGrouped
    />
  );

  // 💪 Handlers

  // ♻️ Lifecycle
  // Notes which headings are on screen, for Expand all.
  useEffect(() => {
    const key = toPathKey(path);
    const keys: string[] = [];

    for (const { filter } of read ?? []) {
      keys.push(toPathKey([...path, filter]));
    }

    drawn.set(key, keys);

    return () => {
      drawn.delete(key);
    };
  }, [drawn, path, read]);

  // 🏁 Early Returns
  if (layout === "table") {
    return (
      <>
        {items.map(({ key, node }) => (
          <Fragment key={key}>{node}</Fragment>
        ))}
        {footer}
      </>
    );
  }

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="heading-list"
    >
      <ResultCards
        cards={items}
        holds="headings"
        layout={layout}
        minimumWidth={settings.cardMinimumWidth}
        widths={results.widths}
      />
      {footer}
    </div>
  );
}
