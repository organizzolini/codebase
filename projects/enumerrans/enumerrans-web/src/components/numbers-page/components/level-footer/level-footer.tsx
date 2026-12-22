import {
  QueryPager,
  Spinner,
  TableCell,
  TableRow,
} from "@codebase/presentation";

import { useLevelPage } from "../../hooks/use-level-page/use-level-page";
import {
  isPagedLevel,
  toColumnCount,
  toIndent,
  withHeadingPagination,
} from "../../numbers-page.utilities";
import { QueryFailure } from "../query-failure/query-failure";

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
 * Renders what ends a level: that it is loading, why it failed, or an opened heading's pager when it has more than one page.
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

  // 🏗 Setup
  // The top level is paged by the query bar.
  // Past the first page, the pager is the way back, however few rows there are.
  const isPaged = isPagedLevel({ page, path, size, total });
  let status: ReactNode;

  if (error !== undefined) {
    status = (
      <QueryFailure
        error={error}
        onRetry={onRetry}
      />
    );
  } else if (total === undefined) {
    status = <Spinner aria-label="Loading" />;
  }

  // The pager stays mounted through loading and failing, keeping its focus.
  const content =
    status === undefined && !isPaged ? undefined : (
      <>
        {status}
        {isPaged ? (
          <QueryPager
            onChange={(next) => {
              onChange(withHeadingPagination(value, path, next), {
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
