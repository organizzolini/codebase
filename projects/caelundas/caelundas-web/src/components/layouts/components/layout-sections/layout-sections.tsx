import { LayoutDatabaseTable } from "./components/layout-database-table/layout-database-table";
import { LayoutTimeline } from "./components/layout-timeline/layout-timeline";

import type { FacetFieldsFragment } from "../../../../graphql/generated/operations";
import type {
  CalendarEventRecord,
  EventGroupLevelInput,
} from "../../../calendar-frame/events-api.types";
import type { GroupTree } from "../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/hooks/use-group-level-store/calendar-group-tree.types";
import type { DateRangeValue } from "../../../query-bar/components/filter-strip/components/calendar-date-picker/calendar-date-picker.types";
import type { TimelineScale } from "../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
import type { QuerySortLevel } from "../../../query-bar/components/sort-strip/sort-strip.types";
import type { ToolbarNavigation } from "../../hooks/use-layout-toolbar/hooks/use-toolbar-navigation/use-toolbar-navigation.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Grouped event rows rendered as a database table or Gantt timeline.
 */
export interface LayoutSectionsProperties {
  anchor: Date;
  className?: string;
  colorOf?: ((event: CalendarEventRecord) => null | string) | undefined;
  columns?: readonly string[] | undefined;
  compact?: boolean | undefined;
  events: readonly CalendarEventRecord[];
  facets: readonly FacetFieldsFragment[];
  firstPosition?: number | undefined;
  groupColors?: ReadonlyMap<string, string> | undefined;
  grouping: readonly EventGroupLevelInput[];
  lastDay?: string | undefined;
  layout: "table" | "timeline";
  layoutClassName?: string | undefined;
  onColumnsChange?: ((columns: readonly string[]) => void) | undefined;
  onDateChange: (date: Date) => void;
  onNavigationChange: (navigation: ToolbarNavigation) => void;
  onRangeChange?: ((range: DateRangeValue) => void) | undefined;
  onSortChange?: ((sort: QuerySortLevel[] | undefined) => void) | undefined;
  scale?: TimelineScale | undefined;
  sort?: readonly QuerySortLevel[] | undefined;
  timeZone: string;
  tree: GroupTree | null;
}

// 🧩 Component

/**
 * Switches between the sectioned event layouts: database table rows and Gantt timeline lanes.
 */
export function LayoutSections(
  properties: Readonly<LayoutSectionsProperties>,
): ReactNode {
  const {
    anchor,
    className,
    colorOf,
    columns,
    compact = false,
    events,
    facets,
    firstPosition,
    groupColors,
    grouping,
    lastDay,
    layout,
    layoutClassName,
    onColumnsChange,
    onDateChange,
    onNavigationChange,
    onRangeChange,
    onSortChange,
    scale = "month",
    sort,
    timeZone,
    tree,
  } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const shared = {
    ...(layoutClassName === undefined ? {} : { className: layoutClassName }),
    anchor,
    colorOf,
    events,
    groupColors,
    grouping,
    onDateChange,
    onNavigationChange,
    timeZone,
    tree,
  };

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="layout-sections"
    >
      {layout === "table" ? (
        <LayoutDatabaseTable
          {...shared}
          columns={columns}
          facets={facets}
          firstPosition={firstPosition}
          lastDay={lastDay}
          onColumnsChange={onColumnsChange}
          onRangeChange={onRangeChange}
          onSortChange={onSortChange}
          sort={sort}
        />
      ) : (
        <LayoutTimeline
          {...shared}
          compact={compact}
          scale={scale}
        />
      )}
    </div>
  );
}
