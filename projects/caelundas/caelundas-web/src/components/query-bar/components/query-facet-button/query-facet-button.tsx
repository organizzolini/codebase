import { Button } from "@codebase/presentation";

import type { ComponentProps, ReactNode } from "react";

// 🔖 Type

/** The facet's label, symbol and swatch, plus its trigger's props. */
export interface QueryFacetButtonProperties extends Omit<
  ComponentProps<typeof Button>,
  "children" | "className" | "title"
> {
  /**
   * Added to the button itself, such as a truncating title.
   */
  buttonClassName?: string;
  className?: string;
  /**
   * The symbol that leads the label.
   */
  icon?: ReactNode;
  label: string;
  /**
   * A color that leads the label, as a small square.
   */
  swatch?: string | undefined;
  /**
   * The full path, for the tooltip.
   */
  title?: string | undefined;
}

// 🧩 Component

/**
 * Renders a facet as a button of its swatch, icon and label.
 */
export function QueryFacetButton(
  properties: Readonly<QueryFacetButtonProperties>,
): ReactNode {
  const {
    buttonClassName,
    className = "contents",
    icon,
    label,
    swatch,
    title,
    ...rest
  } = properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-facet-part=""
      data-testid="query-facet-button"
    >
      <Button
        className={`bg-background dark:bg-input/30 ${label === "" ? "" : "min-w-0 shrink"} ${buttonClassName ?? ""}`.trim()}
        size="sm"
        title={title}
        variant="outline"
        {...rest}
      >
        {swatch === undefined ? null : (
          <span
            aria-hidden="true"
            className="size-3 shrink-0 rounded-sm border"
            data-testid="query-facet-button-swatch"
            style={{ backgroundColor: swatch }}
          />
        )}
        {icon}
        {label === "" ? null : (
          <span className="min-w-0 truncate">{label}</span>
        )}
      </Button>
    </div>
  );
}
