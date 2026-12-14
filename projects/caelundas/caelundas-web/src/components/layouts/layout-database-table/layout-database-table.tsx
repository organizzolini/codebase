import { Table as TableRoot } from "@codebase/presentation";

import { useLayoutDatabaseTable } from "../../../hooks/layout-database-table/use-layout-database-table/use-layout-database-table";
import { useLayoutOpen } from "../../../hooks/layouts/use-layout-group-expansion/hooks/use-layout-open/use-layout-open";
import { useLayoutSync } from "../../../hooks/layouts/use-layout-group-expansion/hooks/use-layout-sync/use-layout-sync";
import { useGroupLevels } from "../../../hooks/query-data/use-group-levels/use-group-levels";
import { useTableColumns } from "../../../hooks/query/use-group-query/hooks/use-table-columns/use-table-columns";
import { useTableQuery } from "../../../hooks/query/use-group-query/hooks/use-table-query/use-table-query";
import { LayoutGroupsError } from "../../layout-states/layout-groups-error/layout-groups-error";

import { LayoutDatabaseTableSkeleton } from "./components/layout-database-table-skeleton/layout-database-table-skeleton";
import { TableBodyRows } from "./components/table-body-rows/table-body-rows";
import { TableHeadStrip } from "./components/table-head-strip/table-head-strip";
import { TableSizer } from "./components/table-sizer/table-sizer";

import type {
  EventGroupLevelInput,
  FacetFieldsFragment,
} from "../../../graphql/generated/operations";
import type { CalendarNavigation } from "../../../hooks/layouts/use-calendar-navigation/use-calendar-navigation.types";
import type { DateRangeValue } from "../../page/calendar-date-picker/calendar-date-picker.types";
import type { EventFilterQuery } from "../../querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type {
  PageData,
  PageQuery,
} from "../../querying/query-bar/components/query-data/components/data-api/events-api.types";
import type { CalendarEventRecord } from "../../querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { QuerySortLevel } from "../../querying/query-bar/components/sort-strip/sort-strip.types";
import type { ReactNode } from "react";

// 🔖 Type

/** Events, tag roots, grouping, sorts, columns, days, and handlers. */
export interface LayoutDatabaseTableProperties {
  anchor: Date;
  className?: string;
  /**
   * Colors an event as the loaded ones are, for the events of the groups it reads; they stay uncolored when absent.
   */
  colorOf?: ((event: CalendarEventRecord) => null | string) | undefined;
  /**
   * The columns to show, as the link names them; the defaults when absent.
   */
  columns?: readonly string[] | undefined;
  events: readonly CalendarEventRecord[];
  facets: readonly FacetFieldsFragment[];
  /**
   * The filter the table's groups and events are read under; none when absent.
   */
  filter?: EventFilterQuery | undefined;
  /**
   * The place of the first event of the page when the table is not grouped, from 1; the first when absent.
   */
  firstPosition?: number | undefined;
  /**
   * Colors by tag key for the group pills; none when colors are off.
   */
  groupColors?: ReadonlyMap<string, string> | undefined;
  grouping: readonly EventGroupLevelInput[];
  /**
   * The last day the table lists, as `YYYY-MM-DD`; the date's whole month when absent.
   */
  lastDay?: string | undefined;
  onColumnsChange?: ((columns: readonly string[]) => void) | undefined;
  onNavigationChange: (navigation: CalendarNavigation) => void;
  /**
   * Called with where the page strip stands among the pages of the top level of a grouped table, once they are read.
   */
  onPageChange?: ((page: PageData) => void) | undefined;
  onRangeChange?: ((range: DateRangeValue) => void) | undefined;
  onSortChange?: ((sort: QuerySortLevel[] | undefined) => void) | undefined;
  /**
   * The page of the top level of a grouped table the link asks for; the first page when absent.
   */
  pageQuery?: PageQuery | undefined;
  sort?: readonly QuerySortLevel[] | undefined;
  timeZone: string;
}

// 🧩 Component

/**
 * Renders the events as a table, a row each with the columns picked, nested under groups that open and close.
 */
export function LayoutDatabaseTable(
  properties: Readonly<LayoutDatabaseTableProperties>,
): ReactNode {
  const {
    className,
    onColumnsChange,
    onPageChange,
    onSortChange,
    sort,
    timeZone,
  } = properties;

  // 🪝 Hooks
  // The levels are read here, at the top, so the stack of a read stays shallow beneath the table.
  const columns = useTableColumns(properties);
  const open = useLayoutOpen();
  const query = useTableQuery(properties, columns);
  const levels = useGroupLevels(query, open.state.expanded, open.prune);
  useLayoutSync({ levels, onPageChange, open, query });
  const {
    bodyReference,
    headReference,
    levelIcons,
    more,
    nodeColors,
    rows,
    syncScroll,
    tableStyle,
    toggle,
  } = useLayoutDatabaseTable(properties, { columns, levels, open });

  // 🏗 Setup

  // 💪 Handlers
  const handleRetry = (): void => {
    levels.retry(open.state.expanded);
  };

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (levels.isLoading) {
    return (
      <div
        aria-busy="true"
        className={className}
        data-testid="layout-database-table"
      >
        <LayoutDatabaseTableSkeleton />
      </div>
    );
  }

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="layout-database-table"
    >
      <div className="flex h-full flex-col border-t">
        <LayoutGroupsError
          error={levels.error}
          onRetry={handleRetry}
          subject="table"
        />
        <TableHeadStrip
          columns={columns}
          onColumnsChange={onColumnsChange}
          onSortChange={onSortChange}
          scrollReference={headReference}
          sort={sort}
        />
        <div
          ref={bodyReference}
          className="min-h-0 flex-1 overflow-auto [&>div]:overflow-visible"
          data-testid="calendar-table-body"
          onScroll={syncScroll}
        >
          <TableRoot
            className="table-fixed [&_td]:overflow-hidden"
            style={tableStyle}
          >
            <TableSizer columns={columns} />
            <TableBodyRows
              columns={columns}
              levelIcons={levelIcons}
              more={more}
              nodeColors={nodeColors}
              onToggle={toggle}
              rows={rows}
              timeZone={timeZone}
            />
          </TableRoot>
        </div>
      </div>
    </div>
  );
}
