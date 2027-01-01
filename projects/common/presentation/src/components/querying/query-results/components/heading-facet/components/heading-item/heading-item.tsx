import { ChevronRight } from "lucide-react";
import { useId } from "react";

import { Badge } from "../../../../../../ui/badge";
import { Card, CardContent, CardHeader } from "../../../../../../ui/card";
import { TableCell, TableRow } from "../../../../../../ui/table";
import { COUNT_FORMAT } from "../../../../../query-pager/query-pager.constants";
import { useResultFormat } from "../../../../hooks/use-result-format/use-result-format";

import { HeadingFacts } from "./components/heading-facts/heading-facts";
import { BOX_CLASS_NAME } from "./heading-item.constants";

import type { Attribute } from "../../../../../query-bar/components/attribute-menu/attribute-menu.types";
import type { QueryCatalogOption } from "../../../../../query-bar/query-bar.types";
import type {
  QueryHeading,
  QueryResultsLayout,
  QueryResultsShared,
} from "../../../../query-results.types";
import type { CSSProperties, ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the HeadingItem component.
 */
export interface HeadingItemProperties {
  /** The attributes a property and its values are named by. */
  attributes?: readonly Attribute[] | undefined;
  /** Styles its card, such as its tint. */
  cardStyle?: CSSProperties | undefined;
  className?: string;
  /** How many columns a table has, beside its carets'. */
  columnCount: number;
  /** How many headings this one is under. */
  depth: number;
  heading: QueryHeading;
  /** Leads its name. */
  icon?: ReactNode;
  isOpen: boolean;
  layout: QueryResultsLayout;
  /** What an open one says before what it holds. */
  lead?: ReactNode;
  /** The metrics a metric's slug is named by. */
  metrics: readonly QueryCatalogOption[];
  onOpenChange: (isOpen: boolean) => void;
  /** Its path key, by which it is found again. */
  pathKey?: string;
  /** Draws its name in place of the default. */
  renderName?: QueryResultsShared<never>["renderName"];
  /** Draws what the heading holds; asked only while it is open. */
  renderOpen: () => ReactNode;
  /** Draws its properties in place of the default. */
  renderProperties?: QueryResultsShared<never>["renderProperties"];
}

// 🧩 Component

/**
 * Renders one heading, a row or a card; only an open one draws what it holds.
 */
export function HeadingItem(
  properties: Readonly<HeadingItemProperties>,
): ReactNode {
  const {
    attributes = [],
    cardStyle,
    className,
    columnCount,
    depth,
    heading,
    icon,
    isOpen,
    layout,
    lead,
    metrics,
    onOpenChange,
    pathKey,
    renderName,
    renderOpen,
    renderProperties,
  } = properties;

  // 🪝 Hooks
  const { toIndent } = useResultFormat();
  const labelId = useId();

  // 🏗 Setup
  const name = renderName?.(heading, depth) ?? heading.name;
  const count = COUNT_FORMAT.format(heading.count);
  const caret = (
    <ChevronRight
      aria-hidden="true"
      className={`size-4 transition-transform ${isOpen ? "rotate-90" : ""}`}
    />
  );
  const facts = (
    <HeadingFacts
      attributes={attributes}
      depth={depth}
      heading={heading}
      metrics={metrics}
      renderProperties={renderProperties}
    />
  );
  const toggle = { "aria-expanded": isOpen, "data-heading-path": pathKey };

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
          className="cursor-pointer"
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
              {icon}
              <span className="font-medium">{name}</span>{" "}
              <Badge variant="secondary">{count}</Badge> {facts}
            </span>
          </th>
        </TableRow>
        {isOpen && lead ? (
          <TableRow className="hover:bg-transparent">
            <TableCell />
            <TableCell
              className="whitespace-normal"
              colSpan={columnCount}
              style={{ paddingInlineStart: toIndent(depth) }}
            >
              {lead}
            </TableCell>
          </TableRow>
        ) : null}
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
        className="gap-2 py-2"
        size="sm"
        style={cardStyle}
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
              {icon}
              <span className="font-medium">{name}</span> {facts}
            </span>{" "}
            <span className={BOX_CLASS_NAME}>{count}</span>
          </button>
        </CardHeader>
        {isOpen ? (
          <CardContent className="flex flex-col gap-2 px-2">
            {lead}
            {renderOpen()}
          </CardContent>
        ) : null}
      </Card>
    </div>
  );
}
