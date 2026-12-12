import { Table as TableRoot } from "@codebase/presentation";

import { useLayoutDatabaseTable } from "../../../hooks/layout-database-table/use-layout-database-table/use-layout-database-table";

import { TableBodyRows } from "./components/table-body-rows/table-body-rows";
import { TableHeadStrip } from "./components/table-head-strip/table-head-strip";
import { TableSizer } from "./components/table-sizer/table-sizer";

import type {
  EventGroupLevelInput,
  FacetFieldsFragment,
} from "../../../graphql/generated/operations";
import type { CalendarNavigation } from "../../../hooks/layouts/use-calendar-navigation/use-calendar-navigation.types";
import type { DateRangeValue } from "../../page/calendar-date-picker/calendar-date-picker.types";
import type {
  CalendarEventRecord,
  GroupOrder,
} from "../../querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { QuerySortLevel } from "../../querying/query-bar/components/sort-strip/sort-strip.types";
import type { ReactNode } from "react";

// 🔖 Type

/** Events, tag roots, grouping, sorts, columns, days, and handlers. */
export interface LayoutDatabaseTableProperties {
  anchor: Date;
  className?: string;
  /**
   * The columns to show, as the link names them; the defaults when absent.
   */
  columns?: readonly string[] | undefined;
  events: readonly CalendarEventRecord[];
  facets: readonly FacetFieldsFragment[];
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
   * The groups the API put on the page, in their order under the sort; every group, as built, when absent.
   */
  groupOrder?: null | readonly GroupOrder[] | undefined;
  /**
   * The last day the table lists, as `YYYY-MM-DD`; the date's whole month when absent.
   */
  lastDay?: string | undefined;
  onColumnsChange?: ((columns: readonly string[]) => void) | undefined;
  onNavigationChange: (navigation: CalendarNavigation) => void;
  onRangeChange?: ((range: DateRangeValue) => void) | undefined;
  onSortChange?: ((sort: QuerySortLevel[] | undefined) => void) | undefined;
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
  const { className, onColumnsChange, onSortChange, sort, timeZone } =
    properties;

  // 🪝 Hooks
  const {
    bodyReference,
    columns,
    headReference,
    levelIcons,
    more,
    nodeColors,
    rows,
    syncScroll,
    tableStyle,
    toggle,
  } = useLayoutDatabaseTable(properties);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns
  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="layout-database-table"
    >
      <div className="flex h-full flex-col border-t">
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
