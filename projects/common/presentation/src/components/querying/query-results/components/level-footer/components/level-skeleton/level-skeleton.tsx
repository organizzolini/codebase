import { cn } from "cn";

import { Skeleton } from "../../../../../../ui/skeleton";
import { TableCell, TableRow } from "../../../../../../ui/table";
import { toIndent } from "../../../../query-results.utilities";

import {
  BAR_CLASS_NAME,
  CARD_GRID_CLASS_NAME,
  HEADING_ROW_HEIGHT,
  MOST_SKELETONS,
  ROW_HEIGHT,
} from "./level-skeleton.constants";

import type { CSSProperties, ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the LevelSkeleton component.
 */
export interface LevelSkeletonProperties {
  /** The narrowest a card may be, as a CSS length. */
  cardMinimumWidth?: string | undefined;
  className?: string;
  /** How many columns a table has, beside its carets'. */
  columnCount: number;
  /** How many headings the level is under. */
  depth: number;
  /** The least height taken, in pixels: that of the page turned from. */
  height?: number;
  /** What the level will hold. */
  holds: "headings" | "rows";
  /** Whether the table starts with the carets' column. */
  isGrouped?: boolean;
  layout: "list" | "table";
  /** The page's size. */
  size: number;
}

// 🧩 Component

/**
 * Renders the shape of a page not yet read, as table rows or cards, hidden from assistive technology.
 */
export function LevelSkeleton(
  properties: Readonly<LevelSkeletonProperties>,
): ReactNode {
  const {
    cardMinimumWidth = "12rem",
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

  // 🏗 Setup
  const places = Array.from(
    { length: Math.min(size, MOST_SKELETONS) },
    (_, place) => place,
  );
  const isHeadings = holds === "headings";
  const grid: CSSProperties & Record<"--query-card-width", string> = {
    "--query-card-width": cardMinimumWidth,
  };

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
      data-testid="level-skeleton"
      style={height > 0 ? { minHeight: height } : undefined}
    >
      <ul
        aria-hidden="true"
        className={isHeadings ? "flex flex-col gap-2" : CARD_GRID_CLASS_NAME}
        style={isHeadings ? undefined : grid}
      >
        {places.map((place) => (
          <li
            key={place}
            data-skeleton={isHeadings ? "headings" : "cards"}
          >
            <Skeleton
              className={`w-full rounded-xl motion-reduce:animate-none ${isHeadings ? "h-12" : "h-32"}`}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
