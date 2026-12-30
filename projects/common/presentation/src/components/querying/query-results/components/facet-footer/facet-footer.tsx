import { TableCell, TableRow } from "../../../../ui/table";
import { useHeadingPaging } from "../../../query-link/hooks/use-heading-paging/use-heading-paging";
import {
  toFacetPage,
  toPathKey,
} from "../../../query-link/query-link.utilities";
import { QueryPager } from "../../../query-pager/query-pager";
import { useResultFormat } from "../../hooks/use-result-format/use-result-format";

import { FacetSkeleton } from "./components/facet-skeleton/facet-skeleton";
import { FacetStatus } from "./components/facet-status/facet-status";
import { useFacetEnd } from "./hooks/use-facet-end/use-facet-end";
import { useKeptHeight } from "./hooks/use-kept-height/use-kept-height";

import type { QueryResultsSettings } from "../../query-results.types";
import type { ReactNode, Ref as Reference } from "react";

// 🔖 Type

/**
 * Properties for the FacetFooter component.
 */
export interface FacetFooterProperties<TRow> {
  className?: string;
  /** Why the facet could not be read. */
  error?: Error | undefined;
  /** What the facet holds, which its skeletons take the shape of. */
  holds: "headings" | "rows";
  /** Whether the table starts with the carets' column. */
  isGrouped?: boolean;
  /** Whether what is asked has no answer yet. */
  isLoading?: boolean;
  /** Asks a failed facet again. */
  onRetry: () => void;
  /** The slugs of the headings opened to reach this facet. */
  path: readonly string[];
  settings: QueryResultsSettings<TRow>;
  /** The heading paged, which names the pager. */
  title: string;
  /** Absent until the facet has been read. */
  total: number | undefined;
}

// 🧩 Component

/**
 * Renders what ends a facet: skeletons until read, empty or failed, or an opened heading's pager.
 */
export function FacetFooter<TRow>(
  properties: Readonly<FacetFooterProperties<TRow>>,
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
  const { toFacetEnd } = useFacetEnd();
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

  const { page, size } = toFacetPage(value, path, defaultPageSize);
  const { end, height, turn } = useKeptHeight({
    layout,
    onTurn: paginate,
    page,
    pathKey: toPathKey(path),
  });

  // 🏗 Setup
  const { hasStatus, isPaged, skipped } = toFacetEnd({
    error,
    isLoading,
    page,
    path,
    size,
    total,
  });

  const skeleton = isLoading ? (
    <FacetSkeleton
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
        <FacetStatus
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
      data-testid="facet-footer"
    >
      {skeleton}
      {content}
    </div>
  );
}

// 🔏 Private Functions

/** The table's row of a facet's status and pager, indented as its facet. */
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
