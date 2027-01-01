import { HEADING_ROW, HOURS_ROW } from "./calendar-grid-row.constants";

import type { GridSpan, GridWindow } from "../../calendar-hour-grid.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * A row's cells, which are drawn, and what stands before them.
 */
export interface CalendarGridRowProperties {
  /**
   * Draws the cell at a place of `spans`.
   */
  children: (index: number) => ReactNode;
  className?: string;
  /**
   * The cell before the days, as wide as the hour labels.
   */
  gutter?: ReactNode;
  /**
   * Whether it is the hours' own row, which also scrolls up and down.
   */
  isHours?: boolean;
  label: string;
  /**
   * What is drawn over the cells.
   */
  overlay?: ReactNode;
  spans: readonly GridSpan[];
  /**
   * The full width of the days, in pixels.
   */
  width: number;
  window: GridWindow;
}

// 🧩 Component

/**
 * Draws a row above the hours, which scrolls sideways with the others, and of its cells only those near the screen.
 */
export function CalendarGridRow(
  properties: Readonly<CalendarGridRowProperties>,
): ReactNode {
  const {
    children,
    className = "flex min-w-0",
    gutter,
    isHours = false,
    label,
    overlay,
    spans,
    width,
    window: [from, to],
  } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const look = isHours ? HOURS_ROW : HEADING_ROW;
  const cells: { index: number; span: GridSpan }[] = [];

  // A loop rather than a filter keeps the call stack shallow.
  for (const [index, span] of spans.entries()) {
    if (span.start < to && span.start + span.width > from) {
      cells.push({ index, span });
    }
  }

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      aria-label={label}
      className={className}
      data-testid="calendar-grid-row"
      role="group"
    >
      <div {...look.gutter}>{gutter}</div>
      <div {...look.scroller}>
        <div
          className={`relative flex overflow-x-clip ${look.cells}`}
          style={{ paddingInlineStart: cells[0]?.span.start, width }}
        >
          {cells.map(({ index, span }) => (
            <div
              key={span.id}
              className="min-w-0 shrink-0"
              style={{ width: span.width }}
            >
              {children(index)}
            </div>
          ))}
          {overlay}
        </div>
      </div>
    </div>
  );
}
