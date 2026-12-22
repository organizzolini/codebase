import {
  Badge,
  Card,
  CardContent,
  CardHeader,
  COUNT_FORMAT,
  nameOf,
  TableRow,
} from "@codebase/presentation";

import {
  formatValue,
  toBusyClassName,
  toColumnCount,
  toIndent,
} from "../../../../numbers-page.utilities";

import type { LevelQuery } from "../../../../../../graphql/generated/operations";
import type { QueryCatalogOption, QueryState } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the HeadingItem component.
 */
export interface HeadingItemProperties {
  className?: string;
  /** How many headings this one is under. */
  depth: number;
  /** The metrics a metric's slug is named by. */
  displays: readonly QueryCatalogOption[];
  heading: LevelQuery["level"]["headings"][number];
  /** True while the next page is awaited. */
  isBusy?: boolean;
  isOpen: boolean;
  layout: "list" | "table";
  onOpenChange: (isOpen: boolean) => void;
  /** Its path key, by which it is found again. */
  pathKey?: string;
  /** Draws what the heading holds; asked only while it is open. */
  renderOpen: () => ReactNode;
  /** What is selected, which is a table's columns. */
  selecting?: QueryState["selecting"];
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
    depth,
    displays,
    heading,
    isBusy = false,
    isOpen,
    layout,
    onOpenChange,
    pathKey,
    renderOpen,
    selecting,
  } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  // The spaces keep the words apart in the button's name.
  const toggle = (
    <button
      aria-expanded={isOpen}
      // The margin keeps a heading scrolled to clear of the table's head.
      className="flex w-full scroll-mt-12 cursor-pointer flex-wrap items-center gap-2 rounded-md text-left text-sm"
      data-heading-path={pathKey}
      onClick={() => {
        onOpenChange(!isOpen);
      }}
      type="button"
    >
      <span aria-hidden="true">{isOpen ? "▾" : "▸"}</span>{" "}
      <span className="font-medium">{heading.name}</span>{" "}
      <Badge
        className="tabular-nums"
        variant="secondary"
      >
        {COUNT_FORMAT.format(heading.count)}
      </Badge>
      {heading.metrics.map((metric) => (
        <Badge
          key={metric.slug}
          className="tabular-nums"
          variant="outline"
        >
          {" "}
          {nameOf(displays, metric.slug)}: {formatValue(metric.value)}
        </Badge>
      ))}
    </button>
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (layout === "table") {
    return (
      <>
        <TableRow
          aria-busy={isBusy || undefined}
          className={toBusyClassName(isBusy)}
        >
          {/* No scope: one table body holds every heading's rows. */}
          <th
            className="p-2 font-normal"
            colSpan={toColumnCount(selecting)}
            style={toIndent(depth)}
          >
            {toggle}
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
        <CardHeader className="px-2">{toggle}</CardHeader>
        {isOpen ? (
          <CardContent className="flex flex-col gap-2 px-2">
            {renderOpen()}
          </CardContent>
        ) : null}
      </Card>
    </div>
  );
}
