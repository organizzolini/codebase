import { use, useMemo } from "react";

import { toPlace } from "../../../../../../../calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/open-places.utilities";
import { PENDING_GROUP_COUNT } from "../../../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/hooks/use-group-level-store/calendar-group-tree.constants";
import { LayoutGroupPlaceholder } from "../../../../../../../layouts-skeleton/components/layout-group-placeholder/layout-group-placeholder";
import { usePlaceMode } from "../../../../hooks/use-place-mode/use-place-mode";
import { CalendarGroupsContext } from "../../../../layout-calendar.constants";
import { CalendarAllDayControl } from "../../../calendar-all-day/components/calendar-all-day-control/calendar-all-day-control";
import { CalendarAllDayIcons } from "../../../calendar-all-day/components/calendar-all-day-icons/calendar-all-day-icons";
import { CalendarOpenGroups } from "../../../calendar-open-groups/calendar-open-groups";
import { toPlacedGroups } from "../../../calendar-open-groups/calendar-open-groups.utilities";
import { isCounted, toBandView } from "../../calendar-month-grid.utilities";

import type { EventSpanInput } from "../../../../../../../../graphql/generated/operations";
import type { AllDayMode } from "../../../calendar-all-day/calendar-all-day.types";
import type { ReactNode } from "react";

// 🔖 Type

/** A month or week, and what draws its groups. */
export interface CalendarMonthBandProperties {
  className?: string;
  groupColors: ReadonlyMap<string, string> | undefined;
  /**
   * Whether the bar spans the month or a week.
   */
  kind: "month" | "week";
  /**
   * What the bar's button says and the bar is named: the month, or the week's number.
   */
  label: string;
  /**
   * A span whose events another bar draws: a week's with its month.
   */
  leftOut?: EventSpanInput | undefined;
  /**
   * The state every bar, and the all-day row, shares.
   */
  mode: AllDayMode;
  onModeChange: (mode: AllDayMode) => void;
  /**
   * Sets every bar of the month to a state, from the button's menu.
   */
  onSetAll?: ((mode: AllDayMode) => void) | undefined;
  /**
   * The month or week, whose first day names the place its groups open in.
   */
  span: EventSpanInput;
  timeZone: string;
}

// 🧩 Component

/**
 * A bar of the groups of events running through every day of its span, placeholders until they are counted.
 */
export function CalendarMonthBand(
  properties: Readonly<CalendarMonthBandProperties>,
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
    span,
    timeZone,
  } = properties;

  // 🪝 Hooks
  const {
    colorOf,
    expanded,
    failed,
    grouping,
    groups: loaded,
    spans,
  } = use(CalendarGroupsContext);
  const groups = useMemo(() => {
    const wanted = leftOut === undefined ? [span] : [span, leftOut];

    // The groups read may count another layout's spans, until this month's land.
    if (grouping.length > 0 && (loaded === null || !isCounted(spans, wanted))) {
      return null;
    }

    return toPlacedGroups(
      loaded ?? [],
      toBandView({
        colorOf,
        colors: groupColors,
        expanded,
        failed,
        kind,
        leftOut,
        span,
        spans,
        timeZone,
      }),
    );
  }, [
    colorOf,
    expanded,
    failed,
    groupColors,
    grouping,
    kind,
    leftOut,
    loaded,
    span,
    spans,
    timeZone,
  ]);
  const place = toPlace(kind, span.first);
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
      data-testid="calendar-month-band"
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
        />
        <div className="max-h-[30vh] min-w-0 flex-1 overflow-y-auto">
          {groups === null ? (
            <LayoutGroupPlaceholder
              className="flex min-w-0 flex-wrap gap-1"
              count={PENDING_GROUP_COUNT}
              shape="pill"
            />
          ) : mode === "contracted" ? (
            <CalendarAllDayIcons
              groups={groups}
              place={place}
              timeZone={timeZone}
            />
          ) : (
            <CalendarOpenGroups
              groups={groups}
              place={place}
              showTime={false}
              timeZone={timeZone}
            />
          )}
        </div>
      </div>
    </div>
  );
}
