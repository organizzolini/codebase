import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";

import { Button } from "@codebase/presentation";

import { SORT_DIRECTIONS } from "./chart-sort-button.constants";

import type { SortDirection } from "../../../../../../../../../query-bar/components/sort-strip/sort-strip.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * A metric's name, its sort now, and the click.
 */
export interface ChartSortButtonProperties {
  className?: string;
  direction: SortDirection | undefined;
  label: string;
  onClick: () => void;
}

// 🧩 Component

/**
 * Renders a small button that cycles the sort by a metric: ascending, descending, none.
 */
export function ChartSortButton(
  properties: Readonly<ChartSortButtonProperties>,
): ReactNode {
  const { className, direction, label, onClick } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const state =
    direction === undefined ? "not sorted" : SORT_DIRECTIONS[direction];
  const Icon =
    direction === undefined
      ? ArrowUpDown
      : direction === "ASC"
        ? ArrowUp
        : ArrowDown;

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="chart-sort-button"
    >
      <Button
        aria-label={`Sort by ${label}: ${state}`}
        data-direction={direction?.toLowerCase() ?? "none"}
        onClick={() => {
          onClick();
        }}
        size="icon-xs"
        title={`Sort by ${label}: ${state}`}
        type="button"
        variant={direction === undefined ? "ghost" : "secondary"}
      >
        <Icon aria-hidden="true" />
      </Button>
    </div>
  );
}
