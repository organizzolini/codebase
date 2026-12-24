import { QueryBar } from "@codebase/presentation";

import { toMenuCatalog } from "./numbers-catalog.utilities";

import type { NumbersCatalog } from "../../numbers-page.types";
import type { ComponentProps, ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the NumbersQueryBar component.
 */
export interface NumbersQueryBarProperties extends Omit<
  ComponentProps<typeof QueryBar>,
  "catalog" | "className"
> {
  catalog: NumbersCatalog;
  className?: string;
}

// 🧩 Component

/**
 * Renders the query bar, its menus drawing what the numbers' catalog offers them.
 */
export function NumbersQueryBar(
  properties: Readonly<NumbersQueryBarProperties>,
): ReactNode {
  // No box of its own, so that the bar lays out as the page's own child.
  const { catalog, className = "contents", value, ...rest } = properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="numbers-query-bar"
    >
      <QueryBar
        {...rest}
        catalog={toMenuCatalog(catalog, value.selecting)}
        value={value}
      />
    </div>
  );
}
