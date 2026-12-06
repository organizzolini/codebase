import { useMemo } from "react";

import { useCalendarColorSchemes } from "../../../hooks/calendar/use-calendar-color-schemes/use-calendar-color-schemes";
import { useCalendarNavigation } from "../../../hooks/calendar/use-calendar-navigation/use-calendar-navigation";
import { DEFAULT_TIMELINE_SCALE } from "../../../hooks/layout/use-layout-params/layout-names.constants";
import { isMetricLayout } from "../../../hooks/layout/use-layout-params/layout-names.utilities";
import { useCalendarDatePicker } from "../../../hooks/page/use-calendar-date-picker/use-calendar-date-picker";
import { Metrics } from "../../layouts/metrics/metrics";
import { createGroupColors } from "../../layouts/table/components/table-group-row/table-group-row.utilities";
import { Table } from "../../layouts/table/table";
import { Timeline } from "../../layouts/timeline/timeline";
import { Week } from "../../layouts/week/week";
import { CalendarToolbar } from "../../page/calendar-toolbar/calendar-toolbar";
import { createEventGroupFields } from "../../querying/query-bar/components/group-strip/components/event-group-model/event-group-fields.utilities";

import {
  EDGE_CLASS_NAMES,
  OPAQUE_CLASS_NAMES,
  STICKY_CLASS_NAMES,
  VENDORED_SURFACE_CLASS_NAMES,
} from "./calendar-surfaces.constants";
import { colorEvents } from "./components/calendar-colors/calendar-colors.utilities";
import { createDatePicker } from "./events-calendar.utilities";

import type { FacetFieldsFragment } from "../../../graphql/generated/operations";
import type {
  LayoutName,
  TimelineScale,
} from "../../../hooks/layout/use-layout-params/layout-names.types";
import type { DayOpener } from "../../layouts/month/month.types";
import type { AllDayMode } from "../../layouts/week/components/calendar-all-day/calendar-all-day.types";
import type { DateRangeValue } from "../../page/calendar-date-picker/calendar-date-picker.types";
import type { EventFilterQuery } from "../../querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { EventGroupLevel } from "../../querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { GroupSort } from "../../querying/query-bar/components/group-strip/components/event-group-tree/event-group-tree.types";
import type {
  CalendarEventRecord,
  GroupOrder,
} from "./components/calendar-loader/calendar-records.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The events, opening day, and display zone.
 */
export interface EventsCalendarProperties {
  /**
   * How much of the week and day's all-day row shows; the groups when absent.
   */
  allDayMode?: AllDayMode | undefined;
  anchor: Date;
  className?: string;
  /**
   * Whether events are drawn in color; they are when absent.
   */
  colors?: boolean;
  /**
   * The columns the table shows; its defaults when absent.
   */
  columns?: readonly string[] | undefined;
  /**
   * Narrows the calendar for a phone: the toolbar lists the layouts in a menu,
   * and the week scrolls sideways under a sticky hour column.
   */
  compact?: boolean;
  /**
   * Whether the metric layouts also measure the period before, to show the change; they do not when absent.
   */
  compare?: boolean;
  /**
   * The filter the metric layouts measure under; none when absent.
   */
  eventFilter?: EventFilterQuery | undefined;
  events: readonly CalendarEventRecord[];
  /**
   * The tag roots the data has, which name the groups.
   */
  facets: readonly FacetFieldsFragment[];
  /**
   * The filter controls the toolbar's second row carries.
   */
  filters?: ReactNode;
  /**
   * The place of the table's first event when it is not grouped, from 1; the first when absent.
   */
  firstPosition?: number | undefined;
  /**
   * The levels the table and timeline are sectioned by; the first colors events.
   */
  grouping: readonly EventGroupLevel[];
  /**
   * The order the API gave the table's and timeline's groups under the sort; as built when absent.
   */
  groupOrder?: null | readonly GroupOrder[] | undefined;
  /**
   * The last day the table and metric layouts show, as `YYYY-MM-DD`; the date's whole month when absent.
   */
  lastDay?: string | undefined;
  /**
   * The month when absent.
   */
  layout?: LayoutName;
  /**
   * The metrics the metric layouts measure, first first; the Charts defaults when absent.
   */
  metrics?: readonly string[] | undefined;
  /**
   * Called with the all-day row's new state.
   */
  onAllDayModeChange?: ((mode: AllDayMode) => void) | undefined;
  /**
   * Called with the table's new columns.
   */
  onColumnsChange?:
    | ((columns: readonly string[] | undefined) => void)
    | undefined;
  /**
   * Called with the new day when the toolbar moves the calendar.
   */
  onDateChange: (date: Date) => void;
  /**
   * Called when a month's day or a week's day heading opens the layout below it.
   */
  onDayOpen?: DayOpener | undefined;
  /**
   * Called with the days the toolbar's date picker applies; the title is plain text without it.
   */
  onRangeChange?: ((range: DateRangeValue) => void) | undefined;
  /**
   * Called with the table's new sorts.
   */
  onSortChange?: ((sort: GroupSort[] | undefined) => void) | undefined;
  /**
   * The span the timeline shows at once; a month when absent.
   */
  scale?: TimelineScale | undefined;
  /**
   * How the timeline orders its groups; as built when absent.
   */
  sort?: readonly GroupSort[] | undefined;
  timeZone: string;
}

// 🧩 Component

/**
 * Renders one toolbar row over the picked layout: the timeline as a Gantt, the table as rows, every other layout in the event calendar.
 */
export function EventsCalendar(
  properties: Readonly<EventsCalendarProperties>,
): ReactNode {
  const {
    anchor,
    className,
    colors = true,
    columns,
    compact = false,
    events: loadedEvents,
    facets,
    filters,
    grouping,
    layout = "month",
    onColumnsChange,
    onDateChange,
    onSortChange,
    scale = DEFAULT_TIMELINE_SCALE,
    sort,
    timeZone,
  } = properties;

  // 🪝 Hooks
  const dates = useCalendarDatePicker();
  const { createColorScheme } = useCalendarColorSchemes();
  const { handleNavigationChange, navigation } = useCalendarNavigation({
    ...properties,
    layout,
    scale,
  });
  const scheme = useMemo(
    () => createColorScheme(grouping, createEventGroupFields(facets)),
    [createColorScheme, facets, grouping],
  );
  const groupColors = useMemo(
    () => (colors ? createGroupColors(scheme.legend) : undefined),
    [colors, scheme],
  );
  const events = useMemo(
    () => colorEvents(loadedEvents, colors, scheme.colorOf),
    [colors, loadedEvents, scheme],
  );

  // 🏗 Setup
  const groups = {
    facets,
    groupColors,
    grouping,
    groupOrder: properties.groupOrder,
    sort,
  };
  const shared = {
    anchor,
    className: "min-h-0 flex-1",
    onDateChange,
    onNavigationChange: handleNavigationChange,
    timeZone,
  };

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="events-calendar"
    >
      <div
        className={`flex h-full flex-col ${EDGE_CLASS_NAMES} ${STICKY_CLASS_NAMES} ${VENDORED_SURFACE_CLASS_NAMES.gridCells} ${OPAQUE_CLASS_NAMES.buttons} ${OPAQUE_CLASS_NAMES.events} ${OPAQUE_CLASS_NAMES.ganttBars} ${OPAQUE_CLASS_NAMES.labels} ${OPAQUE_CLASS_NAMES.pills}`}
      >
        <CalendarToolbar
          compact={compact}
          datePicker={createDatePicker({ ...properties, dates, layout, scale })}
          filters={filters}
          navigation={navigation}
        />
        {layout === "table" ? (
          <Table
            {...shared}
            columns={columns}
            events={events}
            firstPosition={properties.firstPosition}
            {...groups}
            lastDay={properties.lastDay}
            onColumnsChange={onColumnsChange}
            onRangeChange={properties.onRangeChange}
            onSortChange={onSortChange}
          />
        ) : layout === "timeline" ? (
          <Timeline
            {...shared}
            compact={compact}
            events={events}
            {...groups}
            scale={scale}
          />
        ) : isMetricLayout(layout) ? (
          <Metrics
            {...shared}
            compare={properties.compare}
            filter={properties.eventFilter}
            {...groups}
            lastDay={properties.lastDay}
            layout={layout}
            metrics={properties.metrics}
            onRangeChange={properties.onRangeChange}
            onSortChange={onSortChange}
          />
        ) : (
          <Week
            {...shared}
            allDayMode={properties.allDayMode}
            compact={compact}
            events={events}
            {...groups}
            layout={layout}
            onAllDayModeChange={properties.onAllDayModeChange}
            onOpenDay={properties.onDayOpen}
          />
        )}
      </div>
    </div>
  );
}
