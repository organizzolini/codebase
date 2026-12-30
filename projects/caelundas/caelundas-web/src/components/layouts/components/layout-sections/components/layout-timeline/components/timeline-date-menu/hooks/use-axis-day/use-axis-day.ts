import { useCallback, useState } from "react";

import { useCalendarDays } from "../../../../../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days";
import { useEventFormat } from "../../../../../../../../../calendar-page/components/index-calendar/hooks/use-event-format/use-event-format";

import type { UseAxisDayResult } from "./use-axis-day.types";
import type { PointerEvent } from "react";

// 🧩 Hook

/**
 * Gives the day under a press on the timeline's dates, which the Gantt draws with no slot of the app's.
 */
export function useAxisDay(timeZone: string): UseAxisDayResult {
  // 🪝 Hooks
  const { formatCalendarDate } = useCalendarDays();
  const { formatDayName } = useEventFormat();
  const [pressed, setPressed] = useState<Date | undefined>();

  // 🏗 Setup

  // 💪 Handlers
  const handlePointerDown = useCallback(
    (event: PointerEvent<HTMLElement>): void => {
      setPressed(readAxisDate(event));
    },
    [],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    day: pressed && formatCalendarDate(pressed, timeZone),
    handlePointerDown,
    label: pressed && formatDayName(pressed, timeZone),
  };
}

// 🔏 Private Functions

/**
 * The moment under a press on the Gantt's two rows of dates; undefined for a press anywhere else.
 */
function readAxisDate({
  clientX,
  target,
}: Readonly<PointerEvent<HTMLElement>>): Date | undefined {
  const axis =
    target instanceof Element
      ? target
          .closest("[data-slot=gantt-timeline-header]")
          ?.querySelector<HTMLElement>("[data-gantt-axis]")
      : null;

  if (!axis) {
    return undefined;
  }

  const { left, width } = axis.getBoundingClientRect();
  const start = Number(axis.dataset["ganttRangeStart"]);
  const end = Number(axis.dataset["ganttRangeEnd"]);
  const moment = start + ((clientX - left) / width) * (end - start);

  // The range ends at the midnight after its last day.
  return new Date(Math.min(Math.max(moment, start), end - 1));
}
