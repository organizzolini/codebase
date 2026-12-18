import { useEffect, useMemo, useState } from "react";

import { useViewportReaders } from "./hooks/use-viewport-readers/use-viewport-readers";
import { useVisibleRows } from "./hooks/use-visible-rows/use-visible-rows";
import { useWindowRows } from "./hooks/use-window-rows/use-window-rows";

import type { TimelineLayout } from "../use-layout-timeline-lanes/use-layout-timeline-lanes.types";
import type { UseLayoutTimelineWindowResult } from "./use-layout-timeline-window.types";

// 🧩 Hook

/**
 * Gives the bars of the rows in view, and the setter of the body they are measured in.
 */
export function useLayoutTimelineWindow(
  layout: TimelineLayout,
): UseLayoutTimelineWindowResult {
  // 🪝 Hooks
  const { getVisibleTimelineRows, isSameRowSet, windowTimelineBars } =
    useWindowRows();
  const readers = useViewportReaders();
  const { watchVisibleRows } = useVisibleRows(getVisibleTimelineRows, readers);
  // The rows on screen, which alone get their bars, as last measured; `null` until laid out.
  const [measured, setMeasured] = useState<{
    layout: null | TimelineLayout;
    visible: null | ReadonlySet<string>;
  }>({ layout: null, visible: null });
  const [container, setContainer] = useState<HTMLDivElement | null>(null);

  // 🏗 Setup
  // A measure of other rows, such as before a regrouping, would leave the
  // new rows bare, so every row counts as visible until they are measured.
  const shownBars = useMemo(
    () =>
      windowTimelineBars(
        layout.bars,
        measured.layout === layout ? measured.visible : null,
      ),
    [layout, measured, windowTimelineBars],
  );

  // 💪 Handlers

  // ♻️ Lifecycle
  // The Gantt draws every bar it is handed, so only rows in view get theirs; rows keep one track each.
  // The body is measured on scroll and resize, which also catches a group collapsing or expanding.
  useEffect(
    () =>
      container === null
        ? undefined
        : watchVisibleRows(container, (visible) => {
            setMeasured((previous) =>
              previous.layout === layout &&
              isSameRowSet(previous.visible, visible)
                ? previous
                : { layout, visible },
            );
          }),
    [container, layout, watchVisibleRows, isSameRowSet],
  );

  // 🎁 Result
  return { setContainer, shownBars };
}
