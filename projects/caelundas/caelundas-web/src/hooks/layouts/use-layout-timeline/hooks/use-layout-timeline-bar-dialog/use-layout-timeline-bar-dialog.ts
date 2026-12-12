import { createElement, useCallback, useMemo, useState } from "react";

import { EventClusterDialog } from "../../../../../components/events/event-cluster-dialog/event-cluster-dialog";
import { useEventLabel } from "../../../../events/use-event-label/use-event-label";

import type { TimelineBar } from "../../../../../components/events/event-timeline/event-timeline.types";
import type {
  OpenedBar,
  UseLayoutTimelineBarDialogResult,
} from "./use-layout-timeline-bar-dialog.types";
import type { GanttOccurrence } from "@codebase/presentation";

// 🧩 Hook

/**
 * Holds the marker clicked and the dialog that lists its events: the handler
 * to give the Gantt, and the dialog to draw.
 */
export function useLayoutTimelineBarDialog(
  timeZone: string,
): UseLayoutTimelineBarDialogResult {
  // 🪝 Hooks
  const { getEventLabel } = useEventLabel();
  const [opened, setOpened] = useState<OpenedBar>();

  // 🏗 Setup

  // 💪 Handlers
  /**
   * What opens when a marker is clicked: the events it holds, titled by their
   * count, or by the name of the one event.
   */
  const describeBar = useCallback(
    (bar: TimelineBar | undefined): OpenedBar | undefined => {
      const records = bar?.records ?? [];
      const [first] = records;

      if (first === undefined) {
        return undefined;
      }

      return {
        records,
        title:
          records.length > 1
            ? `${String(records.length)} events`
            : getEventLabel(first).name,
      };
    },
    [getEventLabel],
  );
  const handleEventClick = useCallback(
    (occurrence: GanttOccurrence<TimelineBar>) => {
      setOpened(describeBar(occurrence.event.data));
    },
    [describeBar],
  );
  const handleClose = useCallback(() => {
    setOpened(undefined);
  }, []);
  const dialog = useMemo(
    () =>
      createElement(EventClusterDialog, {
        members: opened?.records,
        onClose: handleClose,
        timeZone,
        title: opened?.title ?? "",
      }),
    [handleClose, opened, timeZone],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { dialog, handleEventClick };
}
