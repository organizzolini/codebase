import { QueryPager, TableCell, TableRow } from "@codebase/presentation";

import { useHeadingPaging } from "../../hooks/use-heading-paging/use-heading-paging";
import { useLevelPage } from "../../hooks/use-level-page/use-level-page";
import {
  isPagedLevel,
  toColumnCount,
  toIndent,
} from "../../numbers-page.utilities";

import { LevelStatus } from "./components/level-status/level-status";

import type { NavigationOptions } from "../../numbers-page.types";
import type { QueryState } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the LevelFooter component.
 */
export interface LevelFooterProperties {
  className?: string;
  /** Why the level could not be read. */
  error?: Error | undefined;
  layout: "list" | "table";
  onChange: (next: QueryState, options?: NavigationOptions) => void;
  /** Asks a failed level again. */
  onRetry: () => void;
  /** The slugs of the headings opened to reach this level. */
  path: readonly string[];
  /** The heading paged, which names the pager. */
  title: string;
  /** Absent until the level has been read. */
  total: number | undefined;
  value: QueryState;
}

// 🧩 Component

/**
 * Renders what ends a level: loading, empty or failed, or an opened heading's pager when it has more than one page.
 */
export function LevelFooter(
  properties: Readonly<LevelFooterProperties>,
): ReactNode {
  const {
    className,
    error,
    layout,
    onChange,
    onRetry,
    path,
    title,
    total,
    value,
  } = properties;

  // 🪝 Hooks
  const { page, size } = useLevelPage(value, path);
  const { paginate } = useHeadingPaging(value, path);

  // 🏗 Setup
  // The top level is paged by the query bar.
  // Past the first page, the pager is the way back, however few rows there are.
  const isPaged = isPagedLevel({ page, path, size, total });
  // Rows on the pages before; a page past the last holds none of its own.
  const skipped = (page - 1) * size;
  // Nothing to say once the level holds rows.
  const hasStatus = error !== undefined || (total ?? 0) <= skipped;

  // The pager stays mounted through loading and failing, keeping its focus.
  const content =
    !hasStatus && !isPaged ? undefined : (
      <>
        <LevelStatus
          error={error}
          onRetry={onRetry}
          skipped={skipped}
          total={total}
        />
        {isPaged ? (
          <QueryPager
            onChange={(next) => {
              onChange(paginate(next), {
                resetScroll: false,
              });
            }}
            page={page}
            size={size}
            title={title}
            total={total}
          />
        ) : null}
      </>
    );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (content === undefined) {
    return null;
  }

  if (layout === "table") {
    return (
      <TableRow>
        <TableCell
          className="whitespace-normal"
          colSpan={toColumnCount(value.selecting)}
          style={toIndent(path.length)}
        >
          {content}
        </TableCell>
      </TableRow>
    );
  }

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="level-footer"
    >
      {content}
    </div>
  );
}
