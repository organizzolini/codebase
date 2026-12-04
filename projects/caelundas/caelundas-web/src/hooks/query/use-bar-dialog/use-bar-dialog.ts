import { createElement, useState } from "react";

import { CalendarClusterDialog } from "../../../components/calendar-events/calendar-cluster-dialog/calendar-cluster-dialog";
import { useEventLabel } from "../../events/use-event-label/use-event-label";

import type { TimelineBar } from "../../../components/calendar-display/calendar-timeline/calendar-timeline.types";
import type { OpenedBar, UseBarDialogResult } from "./use-bar-dialog.types";

// 🧩 Hook

/**
 * Holds the marker clicked and the dialog that lists its events: the handler
 * to give the Gantt, and the dialog to draw.
 */
export function useBarDialog(timeZone: string): UseBarDialogResult {
  // 🪝 Hooks
  const { getEventLabel } = useEventLabel();
  const [opened, setOpened] = useState<OpenedBar>();

  // 🏗 Setup

  // 💪 Handlers
  /** Describes a bar for its dialog. */
  const describeBar = (bar: TimelineBar | undefined): OpenedBar | undefined => {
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
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    dialog: createElement(CalendarClusterDialog, {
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
