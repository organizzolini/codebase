import { useMemo } from "react";

import { useOpenPlaces } from "../../../../../../../calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-places/use-open-places";
import { usePlaceMode } from "../../../../hooks/use-place-mode/use-place-mode";
import { useSpanGroups } from "../../../../hooks/use-span-groups/use-span-groups";
import { CalendarAllDayCell } from "../../../calendar-all-day/components/calendar-all-day-cell/calendar-all-day-cell";
import { CalendarAllDayControl } from "../../../calendar-all-day/components/calendar-all-day-control/calendar-all-day-control";

import type { EventSpan } from "../../../../../../../calendar-frame/events-api.types";
import type {
  BandKind,
  LayoutOpening,
} from "../../../../layout-calendar.types";
import type { AllDayMode } from "../../../calendar-all-day/calendar-all-day.types";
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
   * The state every bar, and the all-day row, shares.
   */
  mode: AllDayMode;
  onModeChange: (mode: AllDayMode) => void;
  /**
   * Sets every bar of the layout to a state, from the button's menu.
   */
  onSetAll?: ((mode: AllDayMode) => void) | undefined;
  /**
   * The day the button's menu opens in the other layouts.
   */
  opening?: LayoutOpening | undefined;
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
    mode,
    onModeChange,
    onSetAll,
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
  // A span nothing runs through draws no bar, so it has nothing to open.
  const { changeMode } = usePlaceMode({
    mode,
    onModeChange,
    places: groups === null || groups.length === 0 ? [] : [place],
  });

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
        data-mode={mode}
        data-testid={`calendar-all-${kind}-bar`}
        role="row"
      >
        <CalendarAllDayControl
          className="w-24 shrink-0"
          label={label}
          mode={mode}
          onModeChange={changeMode}
          onSetAll={onSetAll}
          opening={opening}
        />
        <CalendarAllDayCell
          className="max-h-[30vh] min-w-0 flex-1 overflow-y-auto"
          groups={groups}
          mode={mode}
          place={place}
          timeZone={timeZone}
        />
      </div>
    </div>
  );
}
