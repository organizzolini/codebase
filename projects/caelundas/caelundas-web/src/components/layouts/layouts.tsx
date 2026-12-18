import { LayoutTimeline } from "../layout-timeline/layout-timeline";
import { useLayouts } from "../layouts-skeleton/hooks/use-index-parts/hooks/use-layouts/use-layouts";
import { isComparing } from "../query-bar/components/group-strip/hooks/use-group-query/event-group-layouts.utilities";
import { DEFAULT_TIMELINE_SCALE } from "../query-bar/components/layout-strip/hooks/use-layout-parameters/layout-names.constants";
import { isMetricLayout } from "../query-bar/components/layout-strip/hooks/use-layout-parameters/layout-names.utilities";
import { LayoutSkyfield } from "../skyfield-backdrop/components/layout-skyfield/layout-skyfield";

import {
  EDGE_CLASS_NAMES,
  GROUP_BLOCK_CLASS_NAMES,
  OPAQUE_CLASS_NAMES,
  STICKY_CLASS_NAMES,
  VENDORED_SURFACE_CLASS_NAMES,
} from "./calendar-surfaces.constants";
import { CalendarToolbar } from "./components/calendar-toolbar/calendar-toolbar";
import { LayoutCalendar } from "./components/layout-calendar/layout-calendar";
import { LayoutDatabaseMetrics } from "./components/layout-database-metrics/layout-database-metrics";
import { LayoutDatabaseTable } from "./components/layout-database-table/layout-database-table";
import { useGroupColorings } from "./hooks/use-group-colorings/use-group-colorings";
import { useToolbarFilters } from "./hooks/use-toolbar-filters/use-toolbar-filters";
import { useToolbarNavigation } from "./hooks/use-toolbar-navigation/use-toolbar-navigation";

import type {
  EventGroupLevelInput,
  FacetFieldsFragment,
} from "../../graphql/generated/operations";
import type { CalendarEventRecord } from "../layout-groups-provider/hooks/use-group-levels/events-api.types";
import type { GroupTree } from "../layout-groups-provider/hooks/use-group-levels/hooks/use-group-level-store/calendar-group-tree.types";
import type { LoadedMetrics } from "../metric-catalog-provider/hooks/use-catalog-status/calendar-metrics.types";
import type { DateRangeValue } from "../query-bar/components/filter-strip/components/calendar-date-picker/calendar-date-picker.types";
import type { FilterDateRange } from "../query-bar/components/filter-strip/filter-strip.types";
import type { EventFilterQuery } from "../query-bar/components/filter-strip/hooks/use-filter-query/event-filters.types";
import type {
  LayoutName,
  TimelineScale,
} from "../query-bar/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
import type { QuerySortLevel } from "../query-bar/components/sort-strip/sort-strip.types";
import type { AllDayMode } from "./components/layout-calendar/components/calendar-all-day/calendar-all-day.types";
import type { DayOpener } from "./components/layout-calendar/components/time-label/time-label.types";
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
   * The last day the table and metric layouts show, as `YYYY-MM-DD`; the date's whole month when absent.
   */
  lastDay?: string | undefined;
  /**
   * The month when absent.
   */
  layout?: LayoutName;
  /**
   * What the load read for the metric layout; none until it lands.
   */
  loadedMetrics: LoadedMetrics | null;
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
   * Called with the days the toolbar's date picker applies; the title is plain text without it.
   */
  onRangeChange?: ((range: DateRangeValue) => void) | undefined;
  /**
   * Called with the table's new sorts.
   */
  onSortChange?: ((sort: QuerySortLevel[] | undefined) => void) | undefined;
  /**
   * The span the timeline shows at once; a month when absent.
   */
  scale?: TimelineScale | undefined;
  /**
   * How the table and timeline order their groups; as the API gives them when absent.
   */
  sort?: readonly QuerySortLevel[] | undefined;
  /**
   * Whole-week events the grouped month's bars draw.
   */
  spanning: readonly CalendarEventRecord[];
  timeZone: string;
  /**
   * The groups the load read for the picked layout; none while the layout's own load is still to land.
   */
  tree: GroupTree | null;
}

// 🧩 Component

/**
 * Renders one toolbar row over the picked layout: the timeline as a Gantt, the table as rows, every other layout in the event calendar.
 */
export function Layouts(properties: Readonly<LayoutsProperties>): ReactNode {
  const {
    anchor,
    className,
    columns,
    events: loadedEvents,
    facets,
    grouping,
  } = properties;
  const {
    layout = "month",
    onColumnsChange,
    onDateChange,
    onSortChange,
  } = properties;
  const { scale = DEFAULT_TIMELINE_SCALE, sort, timeZone, tree } = properties;
  const colors = properties.colors !== false;
  const compact = Boolean(properties.compact);

  // 🪝 Hooks
  const { handleNavigationChange, navigation } = useToolbarNavigation({
    ...properties,
    layout,
    scale,
  });
  const { createDatePicker, getLayoutClassName } = useLayouts();
  const { toolbarFilters } = useToolbarFilters({
    ...properties,
    createDatePicker,
    layout,
    navigation,
    scale,
  });
  const { colorOf, events, groupColors } = useGroupColorings({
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
    sort,
  };
  const shared = {
    anchor,
    className: getLayoutClassName(compact),
    onDateChange,
    onNavigationChange: handleNavigationChange,
    timeZone,
  };
  // The layouts that list events also color them.
  const listed = { ...shared, colorOf };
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
        className={`flex h-full flex-col ${EDGE_CLASS_NAMES} ${STICKY_CLASS_NAMES} ${GROUP_BLOCK_CLASS_NAMES} ${VENDORED_SURFACE_CLASS_NAMES.gridCells} ${OPAQUE_CLASS_NAMES.buttons} ${OPAQUE_CLASS_NAMES.events} ${OPAQUE_CLASS_NAMES.ganttBars} ${OPAQUE_CLASS_NAMES.labels} ${OPAQUE_CLASS_NAMES.pills}`}
      >
        <CalendarToolbar
          compact={compact}
          filters={toolbarFilters}
        />
        {layout === "skyfield" ? (
          <LayoutSkyfield {...shared} />
        ) : layout === "table" ? (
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
            tree={tree}
          />
        ) : layout === "timeline" ? (
          <LayoutTimeline
            {...listed}
            compact={compact}
            events={events}
            groupColors={groupColors}
            grouping={grouping}
            scale={scale}
            tree={tree}
          />
        ) : isMetricLayout(layout) ? (
          <LayoutDatabaseMetrics
            {...shared}
            compare={isComparing(properties.compare, grouping)}
            {...groups}
            lastDay={properties.lastDay}
            layout={layout}
            loadedMetrics={properties.loadedMetrics}
            onRangeChange={properties.onRangeChange}
            onSortChange={onSortChange}
            tree={tree}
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
            spanning={properties.spanning}
            tree={tree}
          />
        )}
      </div>
    </div>
  );
}
