import {
  Badge,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  nameOf,
  TableCell,
  TableRow,
} from "@codebase/presentation";

import { NumberLink } from "../../../../../number-link/number-link";
import {
  formatValue,
  orderFields,
  toBusyClassName,
  toIndent,
} from "../../../../numbers-page.utilities";

import type { NumbersQuery } from "../../../../../../graphql/generated/operations";
import type { NumbersState } from "../../../../numbers-page.types";
import type { QueryCatalogOption } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the NumbersEntries component.
 */
export interface NumbersEntriesProperties {
  className?: string;
  /** The fields a slug is named by. */
  fields: readonly QueryCatalogOption[];
  /** True while the next page is awaited. */
  isBusy?: boolean;
  layout: "list" | "table";
  /** The slugs of the headings opened to reach these numbers. */
  path: readonly string[];
  rows: NumbersQuery["numbers"]["numbers"];
  /** What is selected, which is a table's columns. */
  selecting?: NumbersState["selecting"];
  /** The tags a slug is named by. */
  tags: readonly QueryCatalogOption[];
}

// 🧩 Component

/**
 * Renders the numbers as table rows, or as cards, each with its fields and its tags.
 */
export function NumbersEntries(
  properties: Readonly<NumbersEntriesProperties>,
): ReactNode {
  const {
    className,
    fields,
    isBusy = false,
    layout,
    path,
    rows,
    selecting,
    tags,
  } = properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (layout === "table") {
    return rows.map((row) => (
      <TableRow
        key={row.value}
        aria-busy={isBusy || undefined}
        className={toBusyClassName(isBusy)}
      >
        {/* Under a heading, the first column is the carets'. */}
        {path.length > 0 ? <TableCell /> : null}
        <th
          className="p-2 text-left"
          scope="row"
          style={toIndent(path.length)}
        >
          <NumberLink value={row.value} />
        </th>
        {selecting?.fields.map((slug) => (
          <TableCell
            key={slug}
            className="tabular-nums"
          >
            {formatValue(
              row.fields.find((field) => field.slug === slug)?.value,
            )}
          </TableCell>
        ))}
        {selecting?.tags.length ? (
          <TableCell>
            <div className="flex gap-1">
              {row.tags.map((tag) => (
                <Badge
                  key={tag}
                  variant="secondary"
                >
                  {nameOf(tags, tag)}
                </Badge>
              ))}
            </div>
          </TableCell>
        ) : null}
      </TableRow>
    ));
  }

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="numbers-entries"
    >
      <ul
        aria-busy={isBusy || undefined}
        className={toBusyClassName(
          isBusy,
          "grid grid-cols-[repeat(auto-fill,minmax(min(12rem,100%),1fr))] gap-2",
        )}
      >
        {rows.map((row) => (
          <li key={row.value}>
            <Card size="sm">
              <CardHeader>
                <CardTitle>
                  <NumberLink value={row.value} />
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-1 text-sm tabular-nums">
                {orderFields(row.fields, selecting?.fields).map((field) => (
                  <p key={field.slug}>
                    <span className="text-muted-foreground">
                      {nameOf(fields, field.slug)}:{" "}
                    </span>
                    {formatValue(field.value)}
                  </p>
                ))}
                <p className="flex flex-wrap gap-1">
                  {row.tags.map((tag) => (
                    <Badge
                      key={tag}
                      variant="secondary"
                    >
                      {nameOf(tags, tag)}
                    </Badge>
                  ))}
                </p>
              </CardContent>
            </Card>
          </li>
        ))}
      </ul>
    </div>
  );
}
