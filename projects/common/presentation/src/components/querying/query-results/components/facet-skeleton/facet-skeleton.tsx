import { cn } from "cn";

import { Skeleton } from "../../../../ui/skeleton";
import { TableCell, TableRow } from "../../../../ui/table";
import { useResultFormat } from "../../hooks/use-result-format/use-result-format";
import { ResultCards } from "../result-cards/result-cards";

import {
  BAR_CLASS_NAME,
  HEADING_ROW_HEIGHT,
  MOST_SKELETONS,
  ROW_HEIGHT,
} from "./facet-skeleton.constants";

import type { QueryResultsLayout } from "../../query-results.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the FacetSkeleton component.
 */
export interface FacetSkeletonProperties {
  /** The narrowest a card may be, as a CSS length. */
  cardMinimumWidth?: string | undefined;
  className?: string;
  /** How many columns a table has, beside its carets'. */
  columnCount: number;
  /** How many headings the facet is under. */
  depth: number;
  /** The least height taken, in pixels: that of the page turned from. */
  height?: number;
  /** What the facet will hold. */
  holds: "headings" | "rows";
  /** Whether the table starts with the carets' column. */
  isGrouped?: boolean;
  layout: QueryResultsLayout;
  /** The page's size. */
  size: number;
}

// 🧩 Component

/**
 * Renders the shape of a page not yet read, as table rows or cards, hidden from assistive technology.
 */
export function FacetSkeleton(
  properties: Readonly<FacetSkeletonProperties>,
): ReactNode {
  const {
    cardMinimumWidth,
    className,
    columnCount,
    depth,
    height = 0,
    holds,
    isGrouped = false,
    layout,
    size,
  } = properties;

  // 🪝 Hooks
  const { toIndent } = useResultFormat();

  // 🏗 Setup
  const places = Array.from(
    { length: Math.min(size, MOST_SKELETONS) },
    (_, place) => place,
  );
  const isHeadings = holds === "headings";

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (layout === "table") {
    const indent = { paddingInlineStart: toIndent(depth) };
    const gap =
      height - places.length * (isHeadings ? HEADING_ROW_HEIGHT : ROW_HEIGHT);

    const rows = places.map((place) => (
      <TableRow
        key={place}
        aria-hidden="true"
        data-skeleton={holds}
      >
        {isHeadings ? (
          <>
            <TableCell>
              <Skeleton className="size-6 motion-reduce:animate-none" />
            </TableCell>
            <TableCell
              colSpan={columnCount}
              style={indent}
            >
              <Skeleton className={`${BAR_CLASS_NAME} w-48`} />
            </TableCell>
          </>
        ) : (
          <>
            {isGrouped ? <TableCell /> : null}
            {Array.from({ length: columnCount }, (_, column) => (
              <TableCell
                key={column}
                style={column === 0 ? indent : undefined}
              >
                <Skeleton className={`${BAR_CLASS_NAME} w-3/4 min-w-8`} />
              </TableCell>
            ))}
          </>
        )}
      </TableRow>
    ));

    return (
      <>
        {/* Above, so the skeletons are by the pager, where the reader is. */}
        {gap > 0 ? (
          <TableRow
            aria-hidden="true"
            data-skeleton="gap"
          >
            <TableCell
              className="p-0"
              colSpan={columnCount + (isGrouped || isHeadings ? 1 : 0)}
              style={{ height: gap }}
            />
          </TableRow>
        ) : null}
        {rows}
      </>
    );
  }

  // 🎨 Markup
  return (
    <div
      // At the foot of a held page, by the pager, where the reader is.
      className={cn(height > 0 && "flex flex-col justify-end", className)}
      data-testid="facet-skeleton"
      style={height > 0 ? { minHeight: height } : undefined}
    >
      <ResultCards
        cards={places.map((place) => ({
          key: String(place),
          node: (
            <Skeleton
              className={`w-full rounded-xl motion-reduce:animate-none ${isHeadings ? "h-12" : "h-32"}`}
              data-skeleton={isHeadings ? "headings" : "cards"}
            />
          ),
        }))}
        holds={holds}
        layout={layout}
        minimumWidth={cardMinimumWidth}
        isHidden
      />
    </div>
  );
}
