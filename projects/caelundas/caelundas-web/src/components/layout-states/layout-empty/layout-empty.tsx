import {
  Button,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@codebase/presentation";

import { SURFACE_CLASS_NAMES } from "../../layouts/layouts/calendar-surfaces.constants";

import { EMPTY_DESCRIPTIONS, EMPTY_TITLES } from "./layout-empty.constants";
import { OutsideDataset } from "./outside-dataset";

import type { CalendarEmptiness } from "../../querying/query-bar/components/query-data/components/data-loader/calendar-loader.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Why the calendar has no events, and where to find some.
 */
export interface LayoutEmptyProperties {
  className?: string;
  emptiness: CalendarEmptiness;
  /**
   * Called to drop every filter; offered only when they are what emptied the
   * period.
   */
  onClearFilters?: (() => void) | undefined;
  /**
   * Called with the first day the data covers.
   */
  onJump: (date: Date) => void;
  /**
   * The days the layout shows, as a phrase such as "this week"; "this month"
   * when absent.
   */
  period?: string | undefined;
}

// 🧩 Component

/**
 * Renders why the calendar shows no events, offering a jump or a filter clear where that helps; announced as a status.
 */
export function LayoutEmpty(
  properties: Readonly<LayoutEmptyProperties>,
): ReactNode {
  const {
    className,
    emptiness,
    onClearFilters,
    onJump,
    period = "this month",
  } = properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (emptiness.kind === "range") {
    return (
      <div
        className={className}
        data-testid="layout-empty"
        role="status"
      >
        <OutsideDataset
          dataset={emptiness.dataset}
          jumpTo={emptiness.jumpTo}
          onJump={onJump}
        />
      </div>
    );
  }

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="layout-empty"
      role="status"
    >
      <Empty
        className={`${SURFACE_CLASS_NAMES.emptyCard} pointer-events-auto max-w-md border shadow-sm`}
      >
        <EmptyHeader>
          <EmptyTitle>{EMPTY_TITLES[emptiness.kind](period)}</EmptyTitle>
          <EmptyDescription>
            {EMPTY_DESCRIPTIONS[emptiness.kind](period)}
          </EmptyDescription>
        </EmptyHeader>
        {emptiness.kind === "filter" && onClearFilters !== undefined ? (
          <EmptyContent>
            <Button
              onClick={() => {
                onClearFilters();
              }}
              variant="outline"
            >
              Clear filters
            </Button>
          </EmptyContent>
        ) : null}
      </Empty>
    </div>
  );
}
