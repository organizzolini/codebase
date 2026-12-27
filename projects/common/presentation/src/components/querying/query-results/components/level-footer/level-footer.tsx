import { TableCell, TableRow } from "../../../../ui/table";
import { useHeadingPaging } from "../../../query-link/hooks/use-heading-paging/use-heading-paging";
import {
  toLevelPage,
  toPathKey,
} from "../../../query-link/query-link.utilities";
import { QueryPager } from "../../../query-pager/query-pager";
import { useResultFormat } from "../../hooks/use-result-format/use-result-format";

import { LevelSkeleton } from "./components/level-skeleton/level-skeleton";
import { LevelStatus } from "./components/level-status/level-status";
import { useKeptHeight } from "./hooks/use-kept-height/use-kept-height";
import { useLevelEnd } from "./hooks/use-level-end/use-level-end";

import type { QueryResultsSettings } from "../../query-results.types";
import type { ReactNode, Ref as Reference } from "react";

// 🔖 Type

/**
 * Properties for the LevelFooter component.
 */
export interface LevelFooterProperties<TRow> {
  className?: string;
  /** Why the level could not be read. */
  error?: Error | undefined;
  /** What the level holds, which its skeletons take the shape of. */
  holds: "headings" | "rows";
  /** Whether the table starts with the carets' column. */
  isGrouped?: boolean;
  /** Whether what is asked has no answer yet. */
  isLoading?: boolean;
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
 * Renders what ends a level: skeletons until read, empty or failed, or an opened heading's pager.
 */
export function LevelFooter<TRow>(
  properties: Readonly<LevelFooterProperties<TRow>>,
): ReactNode {
  const {
    className = "flex flex-col gap-2",
    error,
    holds,
    isGrouped = false,
    isLoading = false,
    onRetry,
    path,
    settings,
    title,
    total,
  } = properties;
  const { columns, defaultPageSize, layout, onChange, results, value } =
    settings;

  // 🪝 Hooks
  const { toLevelEnd } = useLevelEnd();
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

  const { page, size } = toLevelPage(value, path, defaultPageSize);
  const { end, height, turn } = useKeptHeight({
    layout,
    onTurn: paginate,
    page,
    pathKey: toPathKey(path),
  });

  // 🏗 Setup
  const { hasStatus, isPaged, skipped } = toLevelEnd({
    error,
    isLoading,
    page,
    path,
    size,
    total,
  });

  const skeleton = isLoading ? (
    <LevelSkeleton
      cardMinimumWidth={settings.cardMinimumWidth}
      columnCount={columns.length}
      depth={path.length}
      height={height}
      holds={holds}
      isGrouped={isGrouped}
      layout={layout}
      size={size}
    />
  ) : null;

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
          total={isLoading ? undefined : total}
        />
        {isPaged ? (
          <QueryPager
            onChange={turn}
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
  if (content === undefined && skeleton === null) {
    return null;
  }

  if (layout === "table") {
    return (
      <>
        {skeleton}
        {content === undefined ? null : (
          <FooterRow
            depth={path.length}
            end={end}
            isGrouped={isGrouped}
            span={columns.length}
          >
            {content}
          </FooterRow>
        )}
      </>
    );
  }

  // 🎨 Markup
  return (
    <div
      ref={end}
      className={className}
      data-testid="level-footer"
    >
      {skeleton}
      {content}
    </div>
  );
}

// 🔏 Private Functions

/** The table's row of a level's status and pager, indented as its level. */
function FooterRow({
  children,
  depth,
  end,
  isGrouped,
  span,
}: Readonly<{
  children: ReactNode;
  depth: number;
  end: Reference<HTMLTableRowElement>;
  isGrouped: boolean;
  span: number;
}>): ReactNode {
  const { toIndent } = useResultFormat();

  return (
    <TableRow ref={end}>
      {isGrouped ? <TableCell /> : null}
      <TableCell
        className="whitespace-normal"
        colSpan={span}
        style={{ paddingInlineStart: toIndent(depth) }}
      >
        {children}
      </TableCell>
    </TableRow>
  );
}
