import { createElement, useState } from "react";

import { CalendarClusterDialog } from "../../../../../components/events/calendar-cluster-dialog/calendar-cluster-dialog";
import { getEventLabel } from "../../../../../components/events/event-glyphs/components/calendar-glyphs/calendar-glyphs.utilities";

import type { TimelineBar } from "../../../../../components/layouts/timeline/timeline.types";
import type { OpenedBar, UseBarDialogResult } from "./use-bar-dialog.types";

// 🧩 Hook

/**
 * Holds the marker clicked and the dialog that lists its events: the handler
 * to give the Gantt, and the dialog to draw.
 */
export function useBarDialog(timeZone: string): UseBarDialogResult {
  // 🪝 Hooks
  const [opened, setOpened] = useState<OpenedBar>();

  // 🏗 Setup

  // 💪 Handlers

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

// 🔏 Private Functions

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
