import { useCallback, useMemo, useState } from "react";

import { OVERSCAN } from "../../virtual-list.constants";
import { useVirtualWindow } from "../use-virtual-window/use-virtual-window";

import type {
  UseVirtualListOptions,
  UseVirtualListResult,
} from "./use-virtual-list.types";
import type { UIEvent } from "react";

// 🧩 Hook

/**
 * Gives the virtual list the rows in view, their tops, and the handler for its scrolling.
 */
export function useVirtualList<Row>(
  rows: readonly Row[],
  getRowHeight: (row: Row, width: number) => number,
  options: Readonly<UseVirtualListOptions>,
): UseVirtualListResult<Row> {
  const { onReachEnd, size } = options;
  const { viewportHeight, viewportWidth } = size;

  // 🪝 Hooks
  const { getRowOffsets, getVirtualWindow } = useVirtualWindow();
  const [scrollTop, setScrollTop] = useState(0);
  const [answered, setAnswered] = useState<(() => void) | undefined>();
  const offsets = useMemo(
    () => getRowOffsets(rows.map((row) => getRowHeight(row, viewportWidth))),
    [getRowHeight, getRowOffsets, rows, viewportWidth],
  );

  // 🏗 Setup
  const { end, start } = useMemo(
    () =>
      getVirtualWindow({
        offsets,
        overscan: OVERSCAN,
        scrollTop,
        viewportHeight,
      }),
    [getVirtualWindow, offsets, scrollTop, viewportHeight],
  );
  const shownRows = useMemo(() => rows.slice(start, end), [end, rows, start]);

  // 💪 Handlers
  // Only a scroll reaches the end, so a list too short to scroll never calls back.
  // It calls back once per callback handed, so the owner hands a new one after each answer.
  const handleScroll = useCallback(
    (event: UIEvent<HTMLDivElement>): void => {
      const top = event.currentTarget.scrollTop;
      const shown = getVirtualWindow({
        offsets,
        overscan: 0,
        scrollTop: top,
        viewportHeight,
      });

      setScrollTop(top);

      if (top > 0 && shown.end === rows.length && answered !== onReachEnd) {
        setAnswered(() => onReachEnd);
        onReachEnd?.();
      }
    },
    [
      answered,
      getVirtualWindow,
      offsets,
      onReachEnd,
      rows.length,
      viewportHeight,
    ],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    handleScroll,
    offsets,
    shownRows,
    start,
    viewportWidth,
  };
}
