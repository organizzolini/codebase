import { useEffect, useLayoutEffect, useRef as useReference } from "react";

import { Table } from "@codebase/presentation";

import { useTableGroupData } from "../../../hooks/table-groups/use-table-group-data/use-table-group-data";
import { usePickedColumns } from "../../../hooks/table/use-picked-columns/use-picked-columns";
import { useStickyRows } from "../../../hooks/table/use-sticky-rows/use-sticky-rows";
import { useTableNavigation } from "../../../hooks/table/use-table-navigation/use-table-navigation";
import { useTableRows } from "../../../hooks/table/use-table-rows/use-table-rows";
import { AGENDA_DAY_COUNT } from "../events-calendar/components/calendar-views/calendar-views.constants";

import { NO_COLUMNS } from "./calendar-table.constants";
import { TableBodyRows } from "./components/table-body-rows/table-body-rows";
import { TableHeadStrip } from "./components/table-head-strip/table-head-strip";
import { TableSizer } from "./components/table-sizer/table-sizer";

import type { CalendarNavigation } from "../../calendar-controls/calendar-navigation-group/calendar-navigation-group.types";
import type { EventGroupLevel } from "../../calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { GroupSort } from "../../calendar-query/calendar-group-strip/components/event-group-tree/event-group-tree.types";
import type {
  CalendarEventRecord,
  EventFacet,
} from "../events-calendar/components/calendar-loader/calendar-records.types";
import type { ReactNode, UIEvent } from "react";

// 🔖 Type

/** Events, tag roots, grouping, sorts, columns, days, and handlers. */
export interface CalendarTableProperties {
  agendaDays?: number | undefined;
  anchor: Date;
  className?: string;
  /**
   * The columns to show, as the link names them; the defaults when absent.
   */
  columns?: readonly string[] | undefined;
  events: readonly CalendarEventRecord[];
  facets: readonly EventFacet[];
  /**
   * Colors by tag key for the group pills; none when colors are off.
   */
  groupColors?: ReadonlyMap<string, string> | undefined;
  grouping: readonly EventGroupLevel[];
  onColumnsChange?:
    | ((columns: readonly string[] | undefined) => void)
    | undefined;
  onDateChange: (date: Date) => void;
  onNavigationChange: (navigation: CalendarNavigation) => void;
  onSortChange?: ((sort: GroupSort[] | undefined) => void) | undefined;
  sort?: readonly GroupSort[] | undefined;
  timeZone: string;
}

// 🧩 Component

/**
 * Renders the events as a table, a row each with the columns picked, nested under groups that open and close.
 */
export function CalendarTable(
  properties: Readonly<CalendarTableProperties>,
): ReactNode {
  const {
    agendaDays = AGENDA_DAY_COUNT,
    anchor,
    className,
    columns: columnIds = NO_COLUMNS,
    events,
    facets,
    groupColors,
    grouping,
    onColumnsChange,
    onDateChange,
    onNavigationChange,
    onSortChange,
    sort,
    timeZone,
  } = properties;

  // 🪝 Hooks
  const { createTableNavigation } = useTableNavigation();
  const { clipUnderStickyStack } = useStickyRows();
  const { columns, fields, tableStyle } = usePickedColumns(
    columnIds,
    facets,
    grouping.length > 0,
  );
  const rowOptions = {
    anchor,
    dayCount: agendaDays,
    events,
    facets,
    fields,
    grouping,
    sort,
    timeZone,
  };
  const { levelIcons, more, nodeColors, rows, toggle } = useTableRows(
    useTableGroupData(rowOptions),
    groupColors,
  );

  // 🏗 Setup
  const headReference = useReference<HTMLDivElement>(null);
  const bodyReference = useReference<HTMLDivElement>(null);

  // 💪 Handlers
  const syncScroll = (event: UIEvent<HTMLDivElement>): void => {
    if (headReference.current !== null) {
      headReference.current.scrollLeft = event.currentTarget.scrollLeft;
    }

    clipUnderStickyStack(event.currentTarget);
  };

  // ♻️ Lifecycle
  useLayoutEffect(() => {
    clipUnderStickyStack(bodyReference.current);
  }, [bodyReference, columns, rows, clipUnderStickyStack]);

  useEffect(() => {
    onNavigationChange(
      createTableNavigation({
        anchor,
        dayCount: agendaDays,
        onDateChange,
        timeZone,
      }),
    );
  }, [
    agendaDays,
    anchor,
    createTableNavigation,
    onDateChange,
    onNavigationChange,
    timeZone,
  ]);

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="calendar-table"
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
          <Table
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
          </Table>
        </div>
      </div>
    </div>
  );
}
