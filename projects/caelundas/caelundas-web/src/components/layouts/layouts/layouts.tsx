import { useCalendarNavigation } from "../../../hooks/layouts/use-calendar-navigation/use-calendar-navigation";
import { useCalendarToolbarFilters } from "../../../hooks/layouts/use-calendar-toolbar-filters/use-calendar-toolbar-filters";
import { DEFAULT_TIMELINE_SCALE } from "../../../hooks/layouts/use-layout-parameters/layout-names.constants";
import { isMetricLayout } from "../../../hooks/layouts/use-layout-parameters/layout-names.utilities";
import { useLayouts } from "../../../hooks/layouts/use-layouts/use-layouts";
import { useCalendarColorings } from "../../../hooks/query-data/use-calendar-colorings/use-calendar-colorings";
import { CalendarToolbar } from "../../page/calendar-toolbar/calendar-toolbar";
import { LayoutCalendar } from "../layout-calendar/layout-calendar";
import { LayoutDatabaseMetrics } from "../layout-database-metrics/layout-database-metrics";
import { LayoutDatabaseTable } from "../layout-database-table/layout-database-table";
import { LayoutTimeline } from "../layout-timeline/layout-timeline";

import {
  EDGE_CLASS_NAMES,
  OPAQUE_CLASS_NAMES,
  STICKY_CLASS_NAMES,
  VENDORED_SURFACE_CLASS_NAMES,
} from "./calendar-surfaces.constants";

import type {
  EventGroupLevelInput,
  FacetFieldsFragment,
} from "../../../graphql/generated/operations";
import type {
  LayoutName,
  TimelineScale,
} from "../../../hooks/layouts/use-layout-parameters/layout-names.types";
import type { DateRangeValue } from "../../page/calendar-date-picker/calendar-date-picker.types";
import type { EventFilterQuery } from "../../querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { FilterDateRange } from "../../querying/query-bar/components/filter-strip/filter-strip.types";
import type {
  PageData,
  PageQuery,
} from "../../querying/query-bar/components/query-data/components/data-api/events-api.types";
import type {
  CalendarEventRecord,
  GroupOrder,
} from "../../querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { QuerySortLevel } from "../../querying/query-bar/components/sort-strip/sort-strip.types";
import type { DayOpener } from "../../time-labels/time-label/time-label.types";
import type { AllDayMode } from "../layout-calendar/components/calendar-all-day/calendar-all-day.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The events, opening day, and display zone.
 */
export interface LayoutsProperties {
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
   * The filter the metric layouts measure under, and the groups of the table, timeline and calendar are read under; none when absent.
   */
  eventFilter?: EventFilterQuery | undefined;
  events: readonly CalendarEventRecord[];
  /**
   * The tag roots the data has, which name the groups.
   */
  facets: readonly FacetFieldsFragment[];
  /**
   * Draws the filter controls the toolbar carries, handed the days to move and pick.
   */
  filters?: ((date: FilterDateRange) => ReactNode) | undefined;
  /**
   * The place of the table's first event when it is not grouped, from 1; the first when absent.
   */
  firstPosition?: number | undefined;
  /**
   * The levels the table and timeline are sectioned by; the first colors events.
   */
  grouping: readonly EventGroupLevelInput[];
  /**
   * The order the API gave the groups of the calendar's cells under the sort; as built when absent.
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
  onColumnsChange?: ((columns: readonly string[]) => void) | undefined;
  /**
   * Called with the new day when the toolbar moves the calendar.
   */
  onDateChange: (date: Date) => void;
  /**
   * Called when a month's day or a week's day heading opens the layout below it.
   */
  onDayOpen?: DayOpener | undefined;
  /**
   * Called with where the page strip stands among the pages of the top level of a grouped table, once they are read; a grouped timeline, month, week, day, charts and totals report theirs for the notice of why nothing is listed.
   */
  onPageChange?: ((page: PageData) => void) | undefined;
  /**
   * Called with the days the toolbar's date picker applies; the title is plain text without it.
   */
  onRangeChange?: ((range: DateRangeValue) => void) | undefined;
  /**
   * Called with the table's new sorts.
   */
  onSortChange?: ((sort: QuerySortLevel[] | undefined) => void) | undefined;
  /**
   * The page of the table's top level the link asks for; the first page when absent.
   */
  pageQuery?: PageQuery | undefined;
  /**
   * The span the timeline shows at once; a month when absent.
   */
  scale?: TimelineScale | undefined;
  /**
   * How the table and timeline order their groups; as the API gives them when absent.
   */
  sort?: readonly QuerySortLevel[] | undefined;
  timeZone: string;
}

// 🧩 Component

/**
 * Renders one toolbar row over the picked layout: the timeline as a Gantt, the table as rows, every other layout in the event calendar.
 */
export function Layouts(properties: Readonly<LayoutsProperties>): ReactNode {
  const {
    anchor,
    className,
    colors = true,
    columns,
    compact = false,
    events: loadedEvents,
    facets,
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
  const { handleNavigationChange, navigation } = useCalendarNavigation({
    ...properties,
    layout,
    scale,
  });
  const { createDatePicker, getLayoutClassName } = useLayouts();
  const { toolbarFilters } = useCalendarToolbarFilters({
    ...properties,
    createDatePicker,
    layout,
    navigation,
    scale,
  });
  const { colorOf, events, groupColors } = useCalendarColorings({
    colors,
    events: loadedEvents,
    facets,
    grouping,
  });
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
    className: getLayoutClassName(compact),
    filter: properties.eventFilter,
    onDateChange,
    onNavigationChange: handleNavigationChange,
    timeZone,
  };
  // The layouts that list events also color them and report their page.
  const listed = { ...shared, colorOf, onPageChange: properties.onPageChange };
  // 💪 Handlers
  // ♻️ Lifecycle
  // 🏁 Early Returns
  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="layouts"
    >
      <div
        className={`flex h-full flex-col ${EDGE_CLASS_NAMES} ${STICKY_CLASS_NAMES} ${VENDORED_SURFACE_CLASS_NAMES.gridCells} ${OPAQUE_CLASS_NAMES.buttons} ${OPAQUE_CLASS_NAMES.events} ${OPAQUE_CLASS_NAMES.ganttBars} ${OPAQUE_CLASS_NAMES.labels} ${OPAQUE_CLASS_NAMES.pills}`}
      >
        <CalendarToolbar
          compact={compact}
          filters={toolbarFilters}
        />
        {layout === "table" ? (
          <LayoutDatabaseTable
            {...listed}
            columns={columns}
            events={events}
            firstPosition={properties.firstPosition}
            {...groups}
            lastDay={properties.lastDay}
            onColumnsChange={onColumnsChange}
            onRangeChange={properties.onRangeChange}
            onSortChange={onSortChange}
            pageQuery={properties.pageQuery}
          />
        ) : layout === "timeline" ? (
          <LayoutTimeline
            {...listed}
            compact={compact}
            events={events}
            groupColors={groupColors}
            grouping={grouping}
            scale={scale}
            sort={sort}
          />
        ) : isMetricLayout(layout) ? (
          <LayoutDatabaseMetrics
            {...shared}
            compare={properties.compare}
            {...groups}
            lastDay={properties.lastDay}
            layout={layout}
            metrics={properties.metrics}
            onPageChange={properties.onPageChange}
            onRangeChange={properties.onRangeChange}
            onSortChange={onSortChange}
          />
        ) : (
          <LayoutCalendar
            {...listed}
            allDayMode={properties.allDayMode}
            compact={compact}
            events={events}
            facets={facets}
            groupColors={groupColors}
            grouping={grouping}
            layout={layout}
            onAllDayModeChange={properties.onAllDayModeChange}
            onOpenDay={properties.onDayOpen}
            sort={sort}
          />
        )}
      </div>
    </div>
  );
}
