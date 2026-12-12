import { createElement, useState } from "react";

import { EventClusterDialog } from "../../../components/events/event-cluster-dialog/event-cluster-dialog";
import { useEventLabel } from "../../events/use-event-label/use-event-label";

import type { TimelineBar } from "../../../components/layouts/layout-timeline/layout-timeline.types";
import type {
  OpenedBar,
  UseLayoutTimelineBarDialogResult,
} from "./use-layout-timeline-bar-dialog.types";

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
  function describeBar(bar: TimelineBar | undefined): OpenedBar | undefined {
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
  }

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    dialog: createElement(EventClusterDialog, {
      members: opened?.records,
      onClose: () => {
        setOpened(undefined);
      },
      timeZone,
      title: opened?.title ?? "",
    }),
    handleEventClick: (occurrence) => {
      setOpened(describeBar(occurrence.event.data));
    },
  };
}

// 🔏 Private Functions
