import { LayoutDatabaseList } from "./components/layout-database-list/layout-database-list";
import { LayoutDatabaseTable } from "./components/layout-database-table/layout-database-table";
import { LayoutTimeline } from "./components/layout-timeline/layout-timeline";

import type { SortLevelInput } from "../../../../graphql/generated/operations";
import type {
  CalendarEventRecord,
  FacetFieldsFragment,
  LevelsGrouping,
  SortWrite,
} from "../../../calendar-frame/events-api.types";
import type { GroupTree } from "../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/hooks/use-group-level-store/calendar-group-tree.types";
import type {
  PagedLayoutName,
  TimelineScale,
} from "../../../query-bar/hooks/use-layout-parameters/layout-names.types";
import type { DayOpener } from "../layout-calendar/layout-calendar.types";
import type {
  DateRangeNavigation,
  DateRangeValue,
} from "@codebase/presentation";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Grouped events as a table, a card list or a timeline.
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
  grouping: LevelsGrouping;
  lastDay?: string | undefined;
  layout: "timeline" | PagedLayoutName;
  layoutClassName?: string | undefined;
  onColumnsChange?: ((columns: readonly string[]) => void) | undefined;
  onDateChange: (date: Date) => void;
  onNavigationChange: (navigation: DateRangeNavigation) => void;
  onOpenDay?: DayOpener | undefined;
  onRangeChange?: ((range: DateRangeValue) => void) | undefined;
  onSortChange?: SortWrite | undefined;
  scale?: TimelineScale | undefined;
  sort?: readonly SortLevelInput[] | undefined;
  timeZone: string;
  tree: GroupTree | null;
}

// 🧩 Component

/**
 * Switches between the sectioned event layouts: database table rows, nested cards and Gantt timeline lanes.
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
    onOpenDay,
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

  const paged = {
    ...shared,
    columns,
    facets,
    firstPosition,
    lastDay,
    onColumnsChange,
    onRangeChange,
    onSortChange,
    sort,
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
      {layout === "table" ? <LayoutDatabaseTable {...paged} /> : null}
      {layout === "list" ? <LayoutDatabaseList {...paged} /> : null}
      {layout === "timeline" ? (
        <LayoutTimeline
          {...shared}
          compact={compact}
          onOpenDay={onOpenDay}
          scale={scale}
        />
      ) : null}
    </div>
  );
}
