import { ChevronRight } from "lucide-react";
import { Fragment, useId } from "react";

import { Badge } from "../../../../../../ui/badge";
import { Card, CardContent, CardHeader } from "../../../../../../ui/card";
import { TableCell, TableRow } from "../../../../../../ui/table";
import { nameOf } from "../../../../../query-bar/query-bar.utilities";
import { COUNT_FORMAT } from "../../../../../query-pager/query-pager.constants";
import { toBusyClassName, toIndent } from "../../../../query-results.utilities";

import { BOX_CLASS_NAME } from "./heading-item.constants";
import { formatValue } from "./heading-item.utilities";

import type { QueryCatalogOption } from "../../../../../query-bar/query-bar.types";
import type { QueryHeading } from "../../../../query-results.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the HeadingItem component.
 */
export interface HeadingItemProperties {
  className?: string;
  /** How many columns a table has, beside its carets'. */
  columnCount: number;
  /** How many headings this one is under. */
  depth: number;
  heading: QueryHeading;
  /** True while the next page is awaited. */
  isBusy?: boolean;
  isOpen: boolean;
  layout: "list" | "table";
  /** The metrics a metric's slug is named by. */
  metrics: readonly QueryCatalogOption[];
  onOpenChange: (isOpen: boolean) => void;
  /** Its path key, by which it is found again. */
  pathKey?: string;
  /** Draws what the heading holds; asked only while it is open. */
  renderOpen: () => ReactNode;
}

// 🧩 Component

/**
 * Renders one heading, a row or a card; only an open one draws what it holds.
 */
export function HeadingItem(
  properties: Readonly<HeadingItemProperties>,
): ReactNode {
  const {
    className,
    columnCount,
    depth,
    heading,
    isBusy = false,
    isOpen,
    layout,
    metrics,
    onOpenChange,
    pathKey,
    renderOpen,
  } = properties;

  // 🪝 Hooks
  const labelId = useId();

  // 🏗 Setup
  const count = COUNT_FORMAT.format(heading.count);
  const caret = (
    <ChevronRight
      aria-hidden="true"
      className={`size-4 transition-transform ${isOpen ? "rotate-90" : ""}`}
    />
  );
  // The spaces keep the words apart in the button's name.
  const badges = heading.metrics.map((metric) => (
    <Fragment key={metric.slug}>
      <Badge variant="outline">
        {nameOf(metrics, metric.slug)}: {formatValue(metric.value)}
      </Badge>{" "}
    </Fragment>
  ));
  const toggle = {
    "aria-expanded": isOpen,
    "data-heading-path": pathKey,
  };

  // 💪 Handlers
  const handleToggle = (): void => {
    onOpenChange(!isOpen);
  };

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (layout === "table") {
    return (
      <>
        <TableRow
          aria-busy={isBusy || undefined}
          className={toBusyClassName(isBusy, "cursor-pointer")}
          // A press on the button reaches the row, which takes one anywhere.
          onClick={handleToggle}
        >
          <TableCell>
            <button
              {...toggle}
              aria-labelledby={labelId}
              // The margin keeps a heading scrolled to clear of the table's head.
              className="flex size-6 scroll-mt-12 cursor-pointer items-center justify-center rounded-md"
              type="button"
            >
              {caret}
            </button>
          </TableCell>
          {/* No scope: one table body holds every heading's rows. */}
          <th
            className="p-2 font-normal"
            colSpan={columnCount}
            style={{ paddingInlineStart: toIndent(depth) }}
          >
            <span
              className="flex flex-wrap items-center gap-2 text-left tabular-nums"
              id={labelId}
            >
              <span className="font-medium">{heading.name}</span>{" "}
              <Badge variant="secondary">{count}</Badge> {badges}
            </span>
          </th>
        </TableRow>
        {isOpen ? renderOpen() : null}
      </>
    );
  }

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="heading-item"
    >
      <Card
        aria-busy={isBusy || undefined}
        className={toBusyClassName(isBusy, "gap-2 py-2")}
        size="sm"
      >
        <CardHeader className="px-2">
          <button
            {...toggle}
            className="flex w-full scroll-mt-12 cursor-pointer items-center gap-2 rounded-xl text-left text-sm tabular-nums"
            onClick={handleToggle}
            type="button"
          >
            <span className={BOX_CLASS_NAME}>{caret}</span>
            <span className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
              <span className="font-medium">{heading.name}</span> {badges}
            </span>{" "}
            <span className={BOX_CLASS_NAME}>{count}</span>
          </button>
        </CardHeader>
        {isOpen ? (
          <CardContent className="flex flex-col gap-2 px-2">
            {renderOpen()}
          </CardContent>
        ) : null}
      </Card>
    </div>
  );
}
