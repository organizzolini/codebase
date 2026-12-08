import { Button } from "@codebase/presentation";

import type { ComponentProps, ReactNode } from "react";

// 🔖 Type

/** The strip's name, icon, hint and count, plus its trigger's props. */
export interface QueryButtonProperties extends Omit<
  ComponentProps<typeof Button>,
  "children" | "title"
> {
  /**
   * How many facets the strip holds, shown after the title; none when absent.
   */
  count?: number | string | undefined;
  /**
   * What the strip does, which the tooltip says.
   */
  hint?: string | undefined;
  /**
   * The symbol that leads the title.
   */
  icon?: ReactNode;
  /**
   * The strip's name, such as Sort.
   */
  title: string;
}

// 🧩 Component

/**
 * Renders the button that opens a strip, as its icon, title and count.
 */
export function QueryButton(
  properties: Readonly<QueryButtonProperties>,
): ReactNode {
  const { className, count, hint, icon, title, ...rest } = properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <Button
      className={className}
      data-testid="query-button"
      size="sm"
      title={hint}
      variant="outline"
      {...rest}
    >
      {icon}
      {title}
      {count === undefined ? null : (
        <span
          className="bg-muted rounded px-1 tabular-nums"
          data-testid="query-button-count"
        >
          {count}
        </span>
      )}
    </Button>
  );
}
