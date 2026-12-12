import { Button } from "@codebase/presentation";

import { useQueryFacet } from "../../../../../../../hooks/query-strip/use-query-facet/use-query-facet";

import type { SortDirection } from "../../../../../../../graphql/generated/operations";
import type { ComponentProps, ReactNode } from "react";

// 🔖 Type

/** The facet's label, symbol, direction and swatch, plus its trigger's props. */
export interface QueryFacetButtonProperties extends Omit<
  ComponentProps<typeof Button>,
  "children" | "title"
> {
  /**
   * A sort's direction, drawn as an arrow at the right edge.
   */
  direction?: SortDirection | undefined;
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
 * Renders a facet as a button of its swatch, icon, label and direction arrow.
 */
export function QueryFacetButton(
  properties: Readonly<QueryFacetButtonProperties>,
): ReactNode {
  const { className, direction, icon, label, swatch, title, ...rest } =
    properties;

  // 🪝 Hooks
  const sorted = useQueryFacet(label, direction);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <Button
      aria-label={sorted?.ariaLabel}
      className={`bg-background dark:bg-input/30 ${className ?? ""}`.trim()}
      data-testid="query-facet-button"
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
      {label}
      {sorted && <sorted.Arrow aria-hidden="true" />}
    </Button>
  );
}
