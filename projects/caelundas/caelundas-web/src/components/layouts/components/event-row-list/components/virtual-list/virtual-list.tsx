import { useState } from "react";

import { useViewportSize } from "./hooks/use-viewport-size/use-viewport-size";
import { useVirtualList } from "./hooks/use-virtual-list/use-virtual-list";

import type { ReactNode } from "react";

// 🔖 Type

/**
 * The rows, and their height, key, and draw functions.
 */
export interface VirtualListProperties<Row> {
  className?: string;
  /**
   * A row's height in pixels, which its drawing must keep to, in a list
   * `width` pixels wide.
   */
  getRowHeight: (row: Row, width: number) => number;
  /**
   * A key unique to a row, so a row keeps its state as the window slides.
   */
  getRowKey: (row: Row) => string;
  /**
   * Names the scrolling region for assistive technology.
   */
  label: string;
  /**
   * Called when a scroll brings the last row into view.
   */
  onReachEnd?: (() => void) | undefined;
  /**
   * Draws a row; the list places and sizes it.
   */
  renderRow: (row: Row) => ReactNode;
  rows: readonly Row[];
}

// 🧩 Component

/**
 * Renders a vertical list drawing only the rows in view plus a few on each side, with a spacer keeping the scrollbar true.
 */
export function VirtualList<Row>(
  properties: Readonly<VirtualListProperties<Row>>,
): ReactNode {
  const {
    className,
    getRowHeight,
    getRowKey,
    label,
    onReachEnd,
    renderRow,
    rows,
  } = properties;

  // 🪝 Hooks
  const [viewport, setViewport] = useState<HTMLDivElement | null>(null);
  const size = useViewportSize(viewport);
  const { handleScroll, offsets, shownRows, start, viewportWidth } =
    useVirtualList(rows, getRowHeight, { onReachEnd, size });

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="virtual-list"
    >
      <div
        ref={setViewport}
        aria-label={label}
        className="h-full overflow-y-auto overscroll-contain"
        onScroll={handleScroll}
        role="region"
      >
        <div
          className="relative"
          style={{ height: offsets.at(-1) }}
        >
          {shownRows.map((row, at) => (
            <div
              key={getRowKey(row)}
              className="absolute inset-x-0"
              style={{
                height: getRowHeight(row, viewportWidth),
                top: offsets[start + at],
              }}
            >
              {renderRow(row)}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
