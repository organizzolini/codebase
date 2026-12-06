import { useMemo } from "react";

import { EventCalendar, EventCalendarContent } from "@codebase/presentation";

import { useCalendarClusters } from "../../../hooks/calendar/use-calendar-grid-renderers/hooks/use-calendar-clusters/use-calendar-clusters";
import { useCalendarGridRenderers } from "../../../hooks/calendar/use-calendar-grid-renderers/use-calendar-grid-renderers";
import { useCalendarGroups } from "../../../hooks/calendar/use-calendar-groups/use-calendar-groups";
import { useEventsCalendar } from "../../../hooks/calendar/use-events-calendar/use-events-calendar";
import { useLayoutNames } from "../../../hooks/layout/use-layout-names/use-layout-names";
import { CellGroupOrderingContext } from "../../calendar/events-calendar/components/calendar-groups/calendar-groups.constants";
import { NO_NATIVE_TOOLTIP } from "../../calendar/events-calendar/events-calendar.constants";
import { Month } from "../month/month";

import { WeekNavigation } from "./week-navigation";

import type { FacetFieldsFragment } from "../../../graphql/generated/operations";
import type { GridLayoutName } from "../../../hooks/layout/use-layout-parameters/layout-names.types";
import type { CalendarEventRecord } from "../../calendar/events-calendar/components/calendar-loader/calendar-records.types";
import type { CalendarNavigation } from "../../page/calendar-navigation-group/calendar-navigation-group.types";
import type { EventGrouping } from "../../querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { GroupSort } from "../../querying/query-bar/components/group-strip/components/event-group-tree/event-group-tree.types";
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
  facets?: readonly FacetFieldsFragment[] | undefined;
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
  const { getRootOrder, toGroupSort } = useCalendarGroups();
  const { getLayoutGeometry } = useEventsCalendar();
  const roots = useMemo(() => getRootOrder(facets), [facets, getRootOrder]);
  const groupSort = useMemo(
    () => toGroupSort(sort, roots),
    [roots, sort, toGroupSort],
  );
  const clustered = useCalendarClusters({
    anchor,
    compact,
    events,
    groupColors,
    grouping,
    layout,
    roots,
    timeZone,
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

  const { toEventCalendarView } = useLayoutNames();

  // 🏗 Setup
  const calendarView = toEventCalendarView(layout);
  const geometry = getLayoutGeometry(layout, compact);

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
      <CellGroupOrderingContext value={groupSort}>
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
                onOpenDay={onOpenDay}
                timeZone={timeZone}
              />
            ) : undefined}
          </EventCalendarContent>
        </EventCalendar>
      </CellGroupOrderingContext>
    </div>
  );
}
