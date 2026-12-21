import { Link } from "@tanstack/react-router";

import {
  Badge,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@codebase/presentation";

import type { NumbersQuery } from "../../../../../../graphql/generated/operations";
import type { QueryCatalogOption } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the NumbersTable component.
 */
export interface NumbersTableProperties {
  className?: string;
  /** The fields a slug is named by. */
  fields: readonly QueryCatalogOption[];
  rows: NumbersQuery["numbers"]["numbers"];
  /** The slugs of the fields selected, which are the columns, in order. */
  selected: readonly string[];
}

// 🧩 Component

/**
 * Renders the numbers as a table: the number, then a column for each field selected.
 */
export function NumbersTable(
  properties: Readonly<NumbersTableProperties>,
): ReactNode {
  const { className, fields, rows, selected } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  // Naming no field asks for them all, so the columns are the ones that came.
  const columns =
    selected.length > 0
      ? selected
      : (rows[0]?.fields.map((field) => field.slug) ?? []);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="numbers-table"
    >
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Number</TableHead>
            {columns.map((slug) => (
              <TableHead key={slug}>
                {fields.find((field) => field.slug === slug)?.name ?? slug}
              </TableHead>
            ))}
            <TableHead>Tags</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.value}>
              <TableCell className="font-medium">
                <Link
                  params={{ value: String(row.value) }}
                  to="/numbers/$value"
                >
                  {row.value}
                </Link>
              </TableCell>
              {columns.map((slug) => (
                <TableCell key={slug}>
                  {row.fields.find((field) => field.slug === slug)?.value ??
                    "—"}
                </TableCell>
              ))}
              <TableCell className="flex gap-1">
                {row.tags.map((tag) => (
                  <Badge
                    key={tag}
                    variant="secondary"
                  >
                    {tag}
                  </Badge>
                ))}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
