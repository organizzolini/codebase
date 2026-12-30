import { useMemo } from "react";

import { useOpenPlaces } from "../../../../../../../calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-places/use-open-places";
import { usePlaceOpening } from "../../../../hooks/use-place-opening/use-place-opening";
import { useSpanGroups } from "../../../../hooks/use-span-groups/use-span-groups";
import { CalendarAllDayCell } from "../../../calendar-all-day/components/calendar-all-day-cell/calendar-all-day-cell";
import { CalendarAllDayControl } from "../../../calendar-all-day/components/calendar-all-day-control/calendar-all-day-control";

import type { EventSpan } from "../../../../../../../calendar-frame/events-api.types";
import type {
  BandKind,
  LayoutOpening,
} from "../../../../layout-calendar.types";
import type { ReactNode } from "react";

// 🔖 Type

/** A bar's period, and what draws its groups. */
export interface CalendarPeriodBandProperties {
  className?: string;
  groupColors: ReadonlyMap<string, string> | undefined;
  /**
   * The period the bar spans.
   */
  kind: BandKind;
  /**
   * What the bar's button says and the bar is named: the month, the week's number, or the quarter's.
   */
  label: string;
  /**
   * A span whose events another bar draws: a week's with its month.
   */
  leftOut?: EventSpan | undefined;
  /**
   * The day the button's menu opens in the other layouts.
   */
  opening: LayoutOpening;
  /**
   * The period, whose first day names the place its groups open in.
   */
  span: EventSpan;
  timeZone: string;
}

// 🧩 Component

/**
 * A bar of the groups of events running through every day of its span, placeholders until they are counted.
 */
export function CalendarPeriodBand(
  properties: Readonly<CalendarPeriodBandProperties>,
): ReactNode {
  const {
    className,
    groupColors,
    kind,
    label,
    leftOut,
    opening,
    span,
    timeZone,
  } = properties;

  // 🪝 Hooks
  const { toSpanGroups } = useSpanGroups({ groupColors, timeZone });
  const { toPlace } = useOpenPlaces();
  const place = toPlace(kind, span.first);
  const groups = useMemo(
    () => toSpanGroups({ leftOut, place, span }),
    [leftOut, place, span, toSpanGroups],
  );
  const { isOpen, toggle } = usePlaceOpening([{ groups, place }]);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (groups?.length === 0) {
    return null;
  }

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="calendar-period-band"
      style={{ display: "contents" }}
    >
      <div
        aria-label={label}
        className="flex shrink-0 gap-2 border-b p-1"
        data-testid={`calendar-all-${kind}-bar`}
        role="row"
      >
        <CalendarAllDayControl
          className="w-24 shrink-0"
          isOpen={isOpen}
          label={label}
          onToggle={toggle}
          opening={opening}
        />
        <CalendarAllDayCell
          className="max-h-[30vh] min-w-0 flex-1 overflow-y-auto"
          groups={groups}
          place={place}
          timeZone={timeZone}
        />
      </div>
    </div>
  );
}
