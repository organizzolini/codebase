import { Link } from "@tanstack/react-router";

import {
  Badge,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@codebase/presentation";

import type { NumbersQuery } from "../../../../../../graphql/generated/operations";
import type { QueryCatalogOption } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the NumbersList component.
 */
export interface NumbersListProperties {
  className?: string;
  /** The fields a slug is named by. */
  fields: readonly QueryCatalogOption[];
  rows: NumbersQuery["numbers"]["numbers"];
}

// 🧩 Component

/**
 * Renders the numbers as cards, each with its fields and its tags.
 */
export function NumbersList(
  properties: Readonly<NumbersListProperties>,
): ReactNode {
  const { className, fields, rows } = properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="numbers-list"
    >
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(12rem,1fr))] gap-2">
        {rows.map((row) => (
          <li key={row.value}>
            <Card size="sm">
              <CardHeader>
                <CardTitle>
                  <Link
                    params={{ value: String(row.value) }}
                    to="/numbers/$value"
                  >
                    {row.value}
                  </Link>
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-1 text-sm">
                {row.fields.map((field) => (
                  <p key={field.slug}>
                    <span className="text-muted-foreground">
                      {fields.find((option) => option.slug === field.slug)
                        ?.name ?? field.slug}
                      :{" "}
                    </span>
                    {field.value ?? "—"}
                  </p>
                ))}
                <p className="flex flex-wrap gap-1">
                  {row.tags.map((tag) => (
                    <Badge
                      key={tag}
                      variant="secondary"
                    >
                      {tag}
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
