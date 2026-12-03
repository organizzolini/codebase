import { useMemo } from "react";

import { EventCalendar, EventCalendarContent } from "@codebase/presentation";

import { useCalendarClusters } from "../../../hooks/use-calendar-grid-renderers/hooks/use-calendar-clusters/use-calendar-clusters";
import { useCalendarGridRenderers } from "../../../hooks/use-calendar-grid-renderers/use-calendar-grid-renderers";
import { CalendarGroupSortContext } from "../../calendar-display/events-calendar/components/calendar-groups/calendar-groups.constants";
import { getRootOrder } from "../../calendar-display/events-calendar/components/calendar-groups/calendar-groups.utilities";
import { toEventCalendarView } from "../../calendar-display/events-calendar/components/layout-names/layout-names.utilities";
import { NO_NATIVE_TOOLTIP } from "../../calendar-display/events-calendar/events-calendar.constants";
import { getViewLayout } from "../../calendar-display/events-calendar/events-calendar.utilities";
import { createTagRanks } from "../../calendar-query/calendar-group-strip/components/event-group-tree/event-group-sort.utilities";
import { Month } from "../month/month";

import { WeekNavigation } from "./week-navigation";

import type { CalendarNavigation } from "../../calendar-controls/calendar-navigation-group/calendar-navigation-group.types";
import type {
  CalendarEventRecord,
  EventFacet,
} from "../../calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { GridLayoutName } from "../../calendar-display/events-calendar/components/layout-names/layout-names.types";
import type { EventGrouping } from "../../calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { GroupSort } from "../../calendar-query/calendar-group-strip/components/event-group-tree/event-group-tree.types";
import type { DayOpener } from "../month/month.types";
import type { AllDayMode } from "./components/calendar-all-day/calendar-all-day.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Events and layout to draw, and a navigation reporter.
 */
export interface WeekProperties {
  /**
   * How much of the week's all-day row shows; the groups when absent.
   */
  allDayMode?: AllDayMode | undefined;
  anchor: Date;
  className?: string;
  compact: boolean;
  events: readonly CalendarEventRecord[];
  /**
   * The tag roots, which rank groups sorted by a tag.
   */
  facets?: readonly EventFacet[] | undefined;
  groupColors?: ReadonlyMap<string, string> | undefined;
  /**
   * The levels whose first groups the busy cells; the default's when empty.
   */
  grouping?: EventGrouping;
  layout: GridLayoutName;
  onAllDayModeChange?: ((mode: AllDayMode) => void) | undefined;
  onDateChange: (date: Date) => void;
  onNavigationChange: (navigation: CalendarNavigation) => void;
  /**
   * Opens the view below a day: the month's day opens its week, the week's its day.
   */
  onOpenDay?: DayOpener | undefined;
  /**
   * How the groups of a cell are ordered; by their tags' order when absent.
   */
  sort?: readonly GroupSort[] | undefined;
  timeZone: string;
}

// 🧩 Component

/**
 * Renders every layout but the timeline in the vendored event calendar, under
 * the toolbar it is handed; the month is drawn by the app.
 */
export function Week(properties: Readonly<WeekProperties>): ReactNode {
  const {
    allDayMode = "grouped",
    anchor,
    className,
    compact,
    events,
    facets = [],
    groupColors,
    grouping = [],
    layout,
    onAllDayModeChange,
    onDateChange,
    onNavigationChange,
    onOpenDay,
    sort,
    timeZone,
  } = properties;

  // 🪝 Hooks
  const roots = useMemo(() => getRootOrder(facets), [facets]);
  const groupSort = useMemo(
    () => ({ ranks: createTagRanks(facets), roots, sorts: sort }),
    [facets, roots, sort],
  );
  const clustered = useCalendarClusters({
    anchor,
    compact,
    events,
    groupColors,
    grouping,
    roots,
    timeZone,
    view: layout,
  });
  const renderers = useCalendarGridRenderers({
    allDayMode,
    clustered,
    events,
    groupColors,
    grouping,
    onAllDayModeChange,
    onOpenDay,
    timeZone,
  });

  // 🏗 Setup
  const calendarView = toEventCalendarView(layout);
  const geometry = getViewLayout(layout, compact);

  // 💪 Handlers

  // ♻️ Lifecycle
  // 🏁 Early Returns
  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="week"
      style={{ display: "contents" }}
    >
      <CalendarGroupSortContext value={groupSort}>
        <EventCalendar<CalendarEventRecord>
          {...renderers}
          className="min-h-0 flex-1 [--ec-event-min-h:2.25rem]"
          classNames={geometry.classNames}
          date={anchor}
          events={clustered.calendarEvents}
          i18n={NO_NATIVE_TOOLTIP}
          interactions={{ drag: false, resize: false, selectSlot: false }}
          onDateChange={onDateChange}
          onEventClick={clustered.handleEventClick}
          scrollMode={geometry.scrollMode}
          timeZone={timeZone}
          view={calendarView}
          views={[calendarView]}
        >
          <WeekNavigation onNavigationChange={onNavigationChange} />
          <EventCalendarContent className={geometry.contentClassName}>
            {layout === "month" ? (
              <Month
                anchor={anchor}
                events={events}
                groupColors={groupColors}
                grouping={grouping}
                mode={allDayMode}
                onModeChange={onAllDayModeChange}
                onOpenDay={onOpenDay}
                timeZone={timeZone}
              />
            ) : undefined}
          </EventCalendarContent>
        </EventCalendar>
      </CalendarGroupSortContext>
    </div>
  );
}
