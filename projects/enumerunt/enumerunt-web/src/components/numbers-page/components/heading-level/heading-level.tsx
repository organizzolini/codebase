import { Spinner } from "@codebase/presentation";

import { LevelDocument } from "../../../../graphql/generated/operations";
import { useApiRead } from "../../hooks/use-api-read/use-api-read";
import { toApiQuery } from "../../numbers-page.utilities";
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
  const { catalog, className, path, value } = properties;

  // 🪝 Hooks
  const { data, error } = useApiRead(LevelDocument, {
    metrics: [...value.display],
    query: toApiQuery(value, path),
  });

  // 🏗 Setup
  const isLast = path.length + 1 >= (value.grouping?.levels.length ?? 0);

  // 💪 Handlers

  // ♻️ Lifecycle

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
