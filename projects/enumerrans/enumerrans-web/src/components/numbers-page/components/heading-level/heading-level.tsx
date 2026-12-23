import { Fragment } from "react";

import { toPathKey } from "../../hooks/use-open-paths/use-open-paths.utilities";
import { toColumns } from "../../numbers-page.utilities";
import { LevelFooter } from "../level-footer/level-footer";
import { NumbersView } from "../numbers-view/numbers-view";

import { HeadingItem } from "./components/heading-item/heading-item";
import { useHeadings } from "./hooks/use-headings/use-headings";

import type { NavigationOptions } from "../../numbers-page.types";
import type { QueryCatalog, QueryState } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the HeadingLevel component.
 */
export interface HeadingLevelProperties {
  catalog: QueryCatalog;
  className?: string;
  /** How many levels headings nest by, the query's or its view's. */
  depth: number;
  /** True while a level above awaits its page. */
  isBusy?: boolean;
  /** Whether headings are table rows or cards. */
  layout: "list" | "table";
  onChange: (next: QueryState, options?: NavigationOptions) => void;
  /** Told the total once read, for the query bar's page strip. */
  onTotal?: (total: number) => void;
  /** The slugs of the headings opened to reach this level, outermost first. */
  path: readonly string[];
  /** The name of the heading opened to reach this level. */
  title?: string;
  value: QueryState;
}

// 🧩 Component

/**
 * Renders the headings of one grouping level; an open one draws the next level, or the numbers at the last.
 */
export function HeadingLevel(
  properties: Readonly<HeadingLevelProperties>,
): ReactNode {
  const {
    catalog,
    className = "flex flex-col gap-2",
    depth,
    isBusy: isInheritedBusy = false,
    layout,
    onChange,
    onTotal,
    path,
    title = "",
    value,
  } = properties;

  // 🪝 Hooks
  const { error, headings, isLoading, retry, total } = useHeadings({
    onChange,
    onTotal,
    path,
    value,
  });

  // 🏗 Setup
  const columns = value.selecting && toColumns(catalog, value.selecting);
  const isLast = path.length + 1 >= depth;
  const isBusy = isInheritedBusy || (isLoading && headings.length > 0);
  const items = headings.map((entry) => {
    const next = {
      catalog,
      // A card dims what it holds; table rows are each dimmed.
      isBusy: isBusy && layout === "table",
      layout,
      onChange,
      path: entry.path,
      title: entry.heading.name,
      value,
    };

    return {
      key: entry.heading.filter,
      node: (
        <HeadingItem
          depth={path.length}
          heading={entry.heading}
          isBusy={isBusy}
          isOpen={entry.isOpen}
          layout={layout}
          metrics={catalog.metrics ?? []}
          onOpenChange={entry.onOpenChange}
          pathKey={toPathKey(entry.path)}
          renderOpen={() =>
            isLast ? (
              <NumbersView {...next} />
            ) : (
              <HeadingLevel
                {...next}
                depth={depth}
              />
            )
          }
          selecting={columns}
        />
      ),
    };
  });
  const footer = (
    <LevelFooter
      error={error}
      layout={layout}
      onChange={onChange}
      onRetry={retry}
      path={path}
      selecting={columns}
      title={title}
      total={total}
      value={value}
      isGrouped
    />
  );

  // 💪 Handlers

  // ♻️ Lifecycle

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
      data-testid="heading-level"
    >
      <ul className="flex flex-col gap-2">
        {items.map(({ key, node }) => (
          <li key={key}>{node}</li>
        ))}
      </ul>
      {footer}
    </div>
  );
}
