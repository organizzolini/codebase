import { Fragment, useEffect } from "react";

import { toPathKey } from "../../../../../query-link/hooks/use-open-paths/use-open-paths.utilities";
import { LevelFooter } from "../../../level-footer/level-footer";
import { HeadingItem } from "../heading-item/heading-item";

import { toHeadingEntries } from "./heading-list.utilities";

import type {
  QueryLevelAnswer,
  QueryResultsSettings,
} from "../../../../query-results.types";
import type { QueryReading } from "../../../query-read/query-read.types";
import type { OpenedLevel } from "./heading-list.types";
import type { ReactElement, ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the HeadingList component.
 */
export interface HeadingListProperties<TRow> {
  className?: string | undefined;
  /** True while a level above awaits its page. */
  isBusy?: boolean;
  /** The slugs of the headings opened to reach this level. */
  path: readonly string[];
  /** The level's headings, as far as they are read. */
  reading: QueryReading<QueryLevelAnswer>;
  /** Draws what an open heading holds. */
  renderOpen: (level: OpenedLevel) => null | ReactElement;
  settings: QueryResultsSettings<TRow>;
  /** The name of the heading opened to reach this level. */
  title: string;
}

// 🧩 Component

/**
 * Renders the headings read, noting which are drawn, and what ends the level.
 */
export function HeadingList<TRow>(
  properties: Readonly<HeadingListProperties<TRow>>,
): ReactNode {
  const {
    className = "flex flex-col gap-2",
    isBusy: isInheritedBusy = false,
    path,
    reading,
    renderOpen,
    settings,
    title,
  } = properties;
  const { columns, layout, metrics, onChange, results, value } = settings;
  const { data, error, isLoading, retry } = reading;
  const { drawn } = results;

  // 🪝 Hooks

  // 🏗 Setup
  // A failed page draws no headings of the last one.
  const read = error === undefined ? data?.headings : undefined;
  const headings = toHeadingEntries(read, { onChange, path, value });
  const isBusy = isInheritedBusy || (isLoading && headings.length > 0);
  const items = headings.map((entry) => ({
    key: entry.heading.filter,
    node: (
      <HeadingItem
        columnCount={columns.length}
        depth={path.length}
        heading={entry.heading}
        isBusy={isBusy}
        isOpen={entry.isOpen}
        layout={layout}
        metrics={metrics}
        onOpenChange={entry.onOpenChange}
        pathKey={toPathKey(entry.path)}
        renderOpen={() =>
          renderOpen({
            // A card dims what it holds; table rows are each dimmed.
            isBusy: isBusy && layout === "table",
            path: entry.path,
            title: entry.heading.name,
          })
        }
      />
    ),
  }));
  const footer = (
    <LevelFooter
      error={error}
      onRetry={retry}
      path={path}
      settings={settings}
      title={title}
      total={data?.total}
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
      <ul className="flex flex-col gap-2">
        {items.map(({ key, node }) => (
          <li key={key}>{node}</li>
        ))}
      </ul>
      {footer}
    </div>
  );
}
