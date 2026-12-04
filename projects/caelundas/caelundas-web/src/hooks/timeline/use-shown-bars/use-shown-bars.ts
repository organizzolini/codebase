import { useEffect, useMemo, useState } from "react";

import { useRowWatch } from "../use-row-watch/use-row-watch";
import { useTimelineWindow } from "../use-timeline-window/use-timeline-window";

import type { TimelineLayout } from "../../../components/calendar-display/calendar-timeline/components/timeline-lanes/calendar-timeline-lanes.types";
import type { UseShownBarsResult } from "./use-shown-bars.types";

// 🧩 Hook

/**
 * Measures which rows of the laid-out timeline are on screen, and keeps the bars of those alone.
 */
export function useShownBars(
  container: HTMLElement | null,
  layout: TimelineLayout,
): UseShownBarsResult {
  // 🪝 Hooks
  // The rows on screen, as last measured for the rows then laid out; `null` until the body is laid out.
  const [measured, setMeasured] = useState<{
    layout: null | TimelineLayout;
    visible: null | ReadonlySet<string>;
  }>({ layout: null, visible: null });
  const { watchVisibleRows } = useRowWatch();
  const { isSameRowSet, windowTimelineBars } = useTimelineWindow();

  // 🏗 Setup
  // A measure of other rows, such as before a regrouping, would leave the
  // new rows bare, so every row counts as visible until they are measured.
  const visibleRows = measured.layout === layout ? measured.visible : null;
  const shownBars = useMemo(
    () => windowTimelineBars(layout.bars, visibleRows),
    [layout, visibleRows, windowTimelineBars],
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
    [container, isSameRowSet, layout, watchVisibleRows],
  );

  // 🎁 Result
  return { shownBars };
}
