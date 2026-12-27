import {
  Badge,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  TableCell,
  useQueryCatalog,
  useResultFormat,
} from "@codebase/presentation";

import { NumberLink } from "../../../number-link/number-link";
import { useFieldOrder } from "../../hooks/use-field-order/use-field-order";

import type { Columns, NumberRow } from "../../numbers-page.types";
import type { QueryCatalogOption } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the NumberEntry component.
 */
export interface NumberEntryProperties {
  /** The fields and tags a slug is named by. */
  attributes: readonly QueryCatalogOption[];
  className?: string;
  /** What is selected, which is a table's columns and a card's order. */
  columns: Columns;
  layout: "list" | "table";
  row: NumberRow;
}

// 🧩 Component

/**
 * Renders a number as a table row's cells, or as a card, with its fields and tags.
 */
export function NumberEntry(
  properties: Readonly<NumberEntryProperties>,
): ReactNode {
  const { attributes, className, columns, layout, row } = properties;

  // 🪝 Hooks
  const { formatValue } = useResultFormat();
  const { nameOf } = useQueryCatalog();
  const { orderFields } = useFieldOrder();

  // 🏗 Setup
  const badges = row.tags.map((tag) => (
    <Badge
      key={tag}
      variant="secondary"
    >
      {nameOf(attributes, tag)}
    </Badge>
  ));

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (layout === "table") {
    return (
      <>
        <th
          className="p-2 text-left"
          scope="row"
        >
          <NumberLink value={row.value} />
        </th>
        {columns.fields.map((slug) => (
          <TableCell
            key={slug}
            className="tabular-nums"
          >
            {formatValue(
              row.fields.find((field) => field.slug === slug)?.value,
            )}
          </TableCell>
        ))}
        {columns.tags.length > 0 ? (
          <TableCell>
            <div className="flex gap-1">{badges}</div>
          </TableCell>
        ) : null}
      </>
    );
  }

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="number-entry"
    >
      <Card size="sm">
        <CardHeader>
          <CardTitle>
            <NumberLink value={row.value} />
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-1 text-sm tabular-nums">
          {orderFields(row.fields, columns.fields).map((field) => (
            <p key={field.slug}>
              <span className="text-muted-foreground">
                {nameOf(attributes, field.slug)}:{" "}
              </span>
              {formatValue(field.value)}
            </p>
          ))}
          <p className="flex flex-wrap gap-1">{badges}</p>
        </CardContent>
      </Card>
    </div>
  );
}
