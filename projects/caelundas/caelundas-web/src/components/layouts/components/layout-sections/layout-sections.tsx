import { LayoutDatabaseCards } from "./components/layout-database-cards/layout-database-cards";
import { LayoutDatabaseTable } from "./components/layout-database-table/layout-database-table";
import { LayoutTimeline } from "./components/layout-timeline/layout-timeline";

import type { SortingFacetInput } from "../../../../graphql/generated/operations";
import type {
  CalendarEventRecord,
  FacetsGrouping,
  SortWrite,
  ValuedAttribute,
} from "../../../calendar-frame/events-api.types";
import type { GroupTree } from "../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/hooks/use-group-facet-store/calendar-group-tree.types";
import type {
  PagedLayoutName,
  TimelineScale,
} from "../../../query-bar/hooks/use-layout-parameters/layout-names.types";
import type { DayOpener } from "../layout-calendar/layout-calendar.types";
import type {
  CardWidths,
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
  /** The columns each widened card takes, by its row's id. */
  cardWidths: CardWidths;
  className?: string;
  colorOf?: ((event: CalendarEventRecord) => null | string) | undefined;
  columns?: readonly string[] | undefined;
  compact?: boolean | undefined;
  events: readonly CalendarEventRecord[];
  firstPosition?: number | undefined;
  groupColors?: ReadonlyMap<string, string> | undefined;
  grouping: FacetsGrouping;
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
  sort?: readonly SortingFacetInput[] | undefined;
  timeZone: string;
  tree: GroupTree | null;
  valuedAttributes: readonly ValuedAttribute[];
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
    cardWidths,
    className,
    colorOf,
    columns,
    compact = false,
    events,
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
    valuedAttributes,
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
    firstPosition,
    lastDay,
    onColumnsChange,
    onRangeChange,
    onSortChange,
    sort,
    valuedAttributes,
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
      {layout === "grid" || layout === "list" ? (
        <LayoutDatabaseCards
          {...paged}
          layout={layout}
          widths={cardWidths}
        />
      ) : null}
      {layout === "timeline" ? (
        <LayoutTimeline
          {...shared}
          className={["flex flex-col", layoutClassName].join(" ")}
          compact={compact}
          onOpenDay={onOpenDay}
          scale={scale}
        />
      ) : null}
    </div>
  );
}
