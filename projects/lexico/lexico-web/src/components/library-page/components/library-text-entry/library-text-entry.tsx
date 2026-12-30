import { Link } from "@tanstack/react-router";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  TableCell,
} from "@codebase/presentation";

import { useLibraryValues } from "../../hooks/use-library-values/use-library-values";
import { LibraryHighlight } from "../library-highlight/library-highlight";

import type { LibraryText } from "../../library-page.types";
import type { Attribute, QueryCatalogOption } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the LibraryTextEntry component.
 */
export interface LibraryTextEntryProperties {
  /** The attributes a value is worded by. */
  attributes: readonly Attribute[];
  className?: string;
  /** What is shown, in order, the title first. */
  columns: readonly QueryCatalogOption[];
  layout: "list" | "table";
  text: LibraryText;
}

// 🧩 Component

/**
 * Renders a text as a table row's cells, or as a card, its title a link to the Reader.
 */
export function LibraryTextEntry(
  properties: Readonly<LibraryTextEntryProperties>,
): ReactNode {
  const { attributes, className, columns, layout, text } = properties;
  const { matches } = text;

  // 🪝 Hooks
  const { toValueText } = useLibraryValues();

  // 🏗 Setup
  const title = (
    <Link
      className="hover:underline"
      params={{ slug: text.slug }}
      to="/texts/$slug"
    >
      <LibraryHighlight
        field="title"
        matches={matches}
        value={text.title}
      />
    </Link>
  );
  const facts = columns.slice(1).map(({ name, slug }) => {
    const property = text.properties.find((known) => known.slug === slug);
    const value = property ? toValueText(property, attributes) : "";

    return {
      name,
      slug,
      value:
        value === "" ? null : (
          <LibraryHighlight
            field={slug}
            matches={matches}
            value={value}
          />
        ),
    };
  });

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (layout === "table") {
    return (
      <>
        <th
          className="min-w-48 p-2 text-left font-medium"
          scope="row"
        >
          {title}
        </th>
        {facts.map(({ slug, value }) => (
          <TableCell key={slug}>{value}</TableCell>
        ))}
      </>
    );
  }

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="library-text-entry"
    >
      <Card size="sm">
        <CardHeader>
          <CardTitle>{title}</CardTitle>
        </CardHeader>
        {facts.some(({ value }) => value !== null) ? (
          <CardContent className="flex flex-col gap-1 text-sm">
            {facts.map(({ name, slug, value }) =>
              value === null ? null : (
                <p key={slug}>
                  <span className="text-muted-foreground">{name}:</span> {value}
                </p>
              ),
            )}
          </CardContent>
        ) : null}
      </Card>
    </div>
  );
}
