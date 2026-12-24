import { TableCell, TableRow } from "../../../../ui/table";
import { useHeadingPaging } from "../../../query-link/hooks/use-heading-paging/use-heading-paging";
import { useLevelPage } from "../../../query-link/hooks/use-level-page/use-level-page";
import { QueryPager } from "../../../query-pager/query-pager";
import { toIndent } from "../../query-results.utilities";

import { LevelStatus } from "./components/level-status/level-status";
import { toLevelEnd } from "./level-footer.utilities";

import type { QueryResultsSettings } from "../../query-results.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the LevelFooter component.
 */
export interface LevelFooterProperties<TRow> {
  className?: string;
  /** Why the level could not be read. */
  error?: Error | undefined;
  /** Whether the table starts with the carets' column. */
  isGrouped?: boolean;
  /** Asks a failed level again. */
  onRetry: () => void;
  /** The slugs of the headings opened to reach this level. */
  path: readonly string[];
  settings: QueryResultsSettings<TRow>;
  /** The heading paged, which names the pager. */
  title: string;
  /** Absent until the level has been read. */
  total: number | undefined;
}

// 🧩 Component

/**
 * Renders what ends a level: loading, empty or failed, or an opened heading's pager when it has more than one page.
 */
export function LevelFooter<TRow>(
  properties: Readonly<LevelFooterProperties<TRow>>,
): ReactNode {
  const {
    className,
    error,
    isGrouped = false,
    onRetry,
    path,
    settings,
    title,
    total,
  } = properties;
  const { columns, defaultPageSize, layout, onChange, results, value } =
    settings;

  // 🪝 Hooks
  const { page, size } = useLevelPage(value, path, defaultPageSize);
  const { paginate } = useHeadingPaging({
    defaultPageSize,
    drawn: results.drawn,
    onChange,
    onResize: (pathKey) => {
      results.kept.add(pathKey);
    },
    path,
    value,
  });

  // 🏗 Setup
  const { hasStatus, isPaged, skipped } = toLevelEnd({
    error,
    page,
    path,
    size,
    total,
  });

  // The pager stays mounted through loading and failing, keeping its focus.
  const content =
    !hasStatus && !isPaged ? undefined : (
      <>
        <LevelStatus
          describeFailure={settings.describeFailure}
          error={error}
          noun={settings.noun}
          onRetry={onRetry}
          skipped={skipped}
          total={total}
        />
        {isPaged ? (
          <QueryPager
            onChange={paginate}
            page={page}
            size={size}
            sizes={settings.pageSizes}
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
        {isGrouped ? <TableCell /> : null}
        <TableCell
          className="whitespace-normal"
          colSpan={columns.length}
          style={{ paddingInlineStart: toIndent(path.length) }}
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
