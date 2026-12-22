import { useEffect } from "react";

import { Spinner } from "@codebase/presentation";

import { LevelDocument } from "../../../../graphql/generated/operations";
import { useApiRead } from "../../hooks/use-api-read/use-api-read";
import { useLevelPage } from "../../hooks/use-level-page/use-level-page";
import { toApiQuery } from "../../numbers-page.utilities";
import { LevelPageStrip } from "../level-page-strip/level-page-strip";
import { NumbersView } from "../numbers-view/numbers-view";
import { QueryFailure } from "../query-failure/query-failure";

import { HeadingItem } from "./components/heading-item/heading-item";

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
  /** Told the total once read, for the query bar's page strip. */
  onTotal?: (total: number) => void;
  /** The slugs of the headings opened to reach this level, outermost first. */
  path: readonly string[];
  value: QueryState;
}

// 🧩 Component

/**
 * Renders the headings of one grouping level, each closed; opening one draws the next level, or the numbers at the last.
 */
export function HeadingLevel(
  properties: Readonly<HeadingLevelProperties>,
): ReactNode {
  const { catalog, className, depth, onTotal, path, value } = properties;

  // 🪝 Hooks
  const { page, query, setPage, size } = useLevelPage(value, path);
  const { data, error } = useApiRead(LevelDocument, {
    metrics: [...value.display],
    query: toApiQuery(query, path),
  });
  const total = data?.level.pageInfo.total;

  // 🏗 Setup
  const isLast = path.length + 1 >= depth;

  // 💪 Handlers

  // ♻️ Lifecycle
  useEffect(() => {
    if (total !== undefined) onTotal?.(total);
  }, [onTotal, total]);

  // 🏁 Early Returns
  if (error !== undefined) {
    return <QueryFailure error={error} />;
  }

  if (data === undefined) {
    return <Spinner aria-label="Loading" />;
  }

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="heading-level"
    >
      {path.length > 0 ? (
        <LevelPageStrip
          className="mb-2 flex items-center gap-2 text-sm"
          onPageChange={setPage}
          page={page}
          size={size}
          total={total}
        />
      ) : null}
      <ul className="flex flex-col gap-2">
        {data.level.headings.map((heading) => (
          <li key={heading.filter}>
            <HeadingItem
              displays={catalog.displays}
              heading={heading}
              renderOpen={() =>
                isLast ? (
                  <NumbersView
                    catalog={catalog}
                    path={[...path, heading.filter]}
                    value={value}
                  />
                ) : (
                  <HeadingLevel
                    catalog={catalog}
                    depth={depth}
                    path={[...path, heading.filter]}
                    value={value}
                  />
                )
              }
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
