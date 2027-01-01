import { LayoutLoading } from "../layouts-skeleton/components/layout-loading/layout-loading";
import { isComparing } from "../query-bar/hooks/use-group-query/event-group-layouts.utilities";
import { DEFAULT_TIMELINE_SCALE } from "../query-bar/hooks/use-layout-parameters/layout-names.constants";
import {
  isMetricLayout,
  isPagedLayout,
} from "../query-bar/hooks/use-layout-parameters/layout-names.utilities";
import { LayoutSkyfield } from "../skyfield/components/layout-skyfield/layout-skyfield";

import { CalendarToolbar } from "./components/calendar-toolbar/calendar-toolbar";
import { LayoutCalendar } from "./components/layout-calendar/layout-calendar";
import { LayoutDatabaseMetrics } from "./components/layout-database-metrics/layout-database-metrics";
import { LayoutSections } from "./components/layout-sections/layout-sections";
import { useGroupColorings } from "./hooks/use-group-colorings/use-group-colorings";
import { useLayoutToolbar } from "./hooks/use-layout-toolbar/use-layout-toolbar";
import {
  EDGE_CLASS_NAMES,
  GROUP_BLOCK_CLASS_NAMES,
  OPAQUE_CLASS_NAMES,
  STICKY_CLASS_NAMES,
  VENDORED_SURFACE_CLASS_NAMES,
} from "./layouts.constants";

import type { SortingFacetInput } from "../../graphql/generated/operations";
import type {
  CalendarEventRecord,
  FacetsGrouping,
  SortWrite,
  ValuedAttribute,
} from "../calendar-frame/events-api.types";
import type { GroupTree } from "../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/hooks/use-group-facet-store/calendar-group-tree.types";
import type {
  LayoutName,
  TimelineScale,
} from "../query-bar/hooks/use-layout-parameters/layout-names.types";
import type { DayOpener } from "./components/layout-calendar/layout-calendar.types";
import type { LoadedMetrics } from "./components/layout-database-metrics/hooks/use-metric-values/calendar-metrics.types";
import type {
  DateRangeValue,
  FilterDateRange,
  QueryFilterRule,
} from "@codebase/presentation";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The events, opening day, and display zone.
 */
export interface LayoutsProperties {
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
   * Narrows for a phone: no toolbar, and the week scrolls sideways.
   */
  compact?: boolean;
  /**
   * Whether the metric layouts also measure the period before, to show the change; they do not when absent.
   */
  compare?: boolean;
  /**
   * The filter the metric layouts measure under, and the groups of the table, timeline and calendar are read under; none when absent.
   */
  eventFilter?: readonly QueryFilterRule[] | undefined;
  events: readonly CalendarEventRecord[];
  /**
   * Draws the filter controls the toolbar carries, handed the days to move and pick.
   */
  filters?: ((date: FilterDateRange) => ReactNode) | undefined;
  /**
   * Whether the filters float at the bottom of a wide page, which scrolls behind them; they are above the layout when absent.
   */
  filtersBelow?: boolean;
  /**
   * The place of the table's first event when it is not grouped, from 1; the first when absent.
   */
  firstPosition?: number | undefined;
  /**
   * The facets the table and timeline are sectioned by; the first colors events.
   */
  grouping: FacetsGrouping;
  /**
   * Whether the calendar shows closed cards as icons; as names when absent.
   */
  icons?: boolean;
  /**
   * Whether the groups divide each day of the week and day layouts; they do not when absent.
   */
  isDivided?: boolean;
  /**
   * Draws the layout's skeleton in its place; the skyfield has none.
   */
  isLoading?: boolean;
  /**
   * Whether the events are still those of the link before.
   */
  isStale?: boolean | undefined;
  /**
   * The last day the table and metric layouts show, as `YYYY-MM-DD`; the date's whole month when absent.
   */
  lastDay?: string | undefined;
  /**
   * The month when absent.
   */
  layout: LayoutName;
  /**
   * What the load read for the metric layout; none until it lands.
   */
  loadedMetrics: LoadedMetrics | null;
  /**
   * Called with the table's new columns.
   */
  onColumnsChange?: ((columns: readonly string[]) => void) | undefined;
  /**
   * Called with the new day when the toolbar moves the calendar.
   */
  onDateChange: (date: Date) => void;
  /**
   * Called when a button's menu opens its day in another layout.
   */
  onDayOpen?: DayOpener | undefined;
  /**
   * Called with the day, as `YYYY-MM-DD`, the week or day is scrolled to past its period.
   */
  onDayScroll?: ((day: string) => void) | undefined;
  /**
   * Called with the days the toolbar's date picker applies; the title is plain text without it.
   */
  onRangeChange?: ((range: DateRangeValue) => void) | undefined;
  /**
   * Called with the table's new sorts.
   */
  onSortChange?: SortWrite | undefined;
  /**
   * The span the timeline shows at once; a month when absent.
   */
  scale?: TimelineScale | undefined;
  /**
   * How the table and timeline order their groups; as the API gives them when absent.
   */
  sort?: readonly SortingFacetInput[] | undefined;
  timeZone: string;
  /**
   * The groups the load read for the picked layout; none while the layout's own load is still to land.
   */
  tree: GroupTree | null;
  /**
   * The attribute fields the data has, which name the groups.
   */
  valuedAttributes: readonly ValuedAttribute[];
}

// 🧩 Component

/**
 * Renders one toolbar row over the picked layout: the timeline as a Gantt, the table as rows, every other layout in the event calendar.
 */
export function Layouts(properties: Readonly<LayoutsProperties>): ReactNode {
  const {
    anchor,
    className,
    events: loadedEvents,
    filtersBelow,
    grouping,
    layout,
    scale = DEFAULT_TIMELINE_SCALE,
    sort,
    timeZone,
    tree,
    valuedAttributes,
  } = properties;
  const compact = Boolean(properties.compact);

  // 🪝 Hooks
  const {
    handleNavigationChange,
    isPageScrolling,
    layoutClassName,
    toolbarFilters,
  } = useLayoutToolbar({ ...properties, compact, layout, scale });
  const { colorOf, events, groupColors } = useGroupColorings({
    colors: properties.colors !== false,
    events: loadedEvents,
    grouping,
    valuedAttributes,
  });

  // 🏗 Setup
  const groups = { groupColors, grouping, sort, valuedAttributes };
  const shared = {
    anchor,
    className: layoutClassName,
    onDateChange: properties.onDateChange,
    onNavigationChange: handleNavigationChange,
    timeZone,
  };
  const ranged = {
    ...shared,
    lastDay: properties.lastDay,
    onRangeChange: properties.onRangeChange,
  };
  const toolbar = (
    <CalendarToolbar
      filters={toolbarFilters}
      isLast={filtersBelow}
    />
  );
  // A phone has no toolbar row: its filters follow the layout.
  const [above, below] = compact ? [null, toolbarFilters] : [toolbar, null];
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
        className={`flex h-full flex-col ${EDGE_CLASS_NAMES} ${STICKY_CLASS_NAMES} ${GROUP_BLOCK_CLASS_NAMES} ${VENDORED_SURFACE_CLASS_NAMES.gridCells} ${OPAQUE_CLASS_NAMES.buttons} ${OPAQUE_CLASS_NAMES.events} ${OPAQUE_CLASS_NAMES.ganttBars} ${OPAQUE_CLASS_NAMES.pills}`}
      >
        {above}
        {properties.isLoading ? (
          <LayoutLoading
            {...ranged}
            isPageScrolling={isPageScrolling}
            layout={layout}
            scale={scale}
          />
        ) : layout === "skyfield" ? (
          <LayoutSkyfield
            {...ranged}
            compact={isPageScrolling}
            events={loadedEvents}
          />
        ) : isPagedLayout(layout) || layout === "timeline" ? (
          <LayoutSections
            {...ranged}
            className={`flex flex-col ${layoutClassName}`}
            colorOf={colorOf}
            columns={properties.columns}
            compact={compact}
            events={events}
            firstPosition={properties.firstPosition}
            {...groups}
            layout={layout}
            layoutClassName={layoutClassName}
            onColumnsChange={properties.onColumnsChange}
            onOpenDay={properties.onDayOpen}
            onSortChange={properties.onSortChange}
            scale={scale}
            tree={tree}
          />
        ) : isMetricLayout(layout) ? (
          <LayoutDatabaseMetrics
            {...ranged}
            {...groups}
            compare={isComparing(properties.compare, grouping.facets)}
            layout={layout}
            loadedMetrics={properties.loadedMetrics}
            onSortChange={properties.onSortChange}
            tree={tree}
          />
        ) : (
          <LayoutCalendar
            {...shared}
            {...groups}
            colorOf={colorOf}
            compact={compact}
            events={events}
            filter={properties.eventFilter}
            icons={properties.icons}
            isDivided={properties.isDivided}
            isPageScrolling={isPageScrolling}
            isStale={properties.isStale}
            layout={layout}
            onDayScroll={properties.onDayScroll}
            onOpenDay={properties.onDayOpen}
            tree={tree}
          />
        )}
        {/* A phone's query bar ends the page, leaving room for itself. */}
        {below}
      </div>
    </div>
  );
}
