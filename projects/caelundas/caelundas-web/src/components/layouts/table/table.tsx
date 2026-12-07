import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef as useReference,
} from "react";

import { Table as TableRoot } from "@codebase/presentation";

import { useTableRows } from "../../../hooks/params/use-query-parameters/hooks/use-grouping/hooks/use-table-rows/use-table-rows";
import { useTableGroupRow } from "../../../hooks/skyfield/use-table-group-row/use-table-group-row";
import { useTableSticky } from "../../../hooks/skyfield/use-table-sticky/use-table-sticky";
import { useTable } from "../../../hooks/skyfield/use-table/use-table";
import { createEventGroupFields } from "../../querying/query-bar/components/group-strip/components/event-group-model/event-group-fields.utilities";

import { TableBodyRows } from "./components/table-body-rows/table-body-rows";
import { TableHeadStrip } from "./components/table-head-strip/table-head-strip";
import { TableSizer } from "./components/table-sizer/table-sizer";
import { GROUP_COLUMN, NO_COLUMNS, NUMBER_COLUMN } from "./table.constants";

import type { FacetFieldsFragment } from "../../../graphql/generated/operations";
import type {
  CalendarEventRecord,
  GroupOrder,
} from "../../calendar/events-calendar/components/calendar-loader/calendar-records.types";
import type { DateRangeValue } from "../../page/calendar-date-picker/calendar-date-picker.types";
import type { CalendarNavigation } from "../../page/calendar-navigation-group/calendar-navigation-group.types";
import type { EventGroupLevel } from "../../querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { GroupSort } from "../../querying/query-bar/components/group-strip/components/event-group-tree/event-group-tree.types";
import type { ReactNode, UIEvent } from "react";

// 🔖 Type

/** Events, tag roots, grouping, sorts, columns, days, and handlers. */
export interface TableProperties {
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
  grouping: readonly EventGroupLevel[];
  /**
   * The groups the API put on the page, in their order under the sort; every group, as built, when absent.
   */
  groupOrder?: null | readonly GroupOrder[] | undefined;
  /**
   * The last day the table lists, as `YYYY-MM-DD`; the date's whole month when absent.
   */
  lastDay?: string | undefined;
  onColumnsChange?:
    | ((columns: readonly string[] | undefined) => void)
    | undefined;
  onNavigationChange: (navigation: CalendarNavigation) => void;
  onRangeChange?: ((range: DateRangeValue) => void) | undefined;
  onSortChange?: ((sort: GroupSort[] | undefined) => void) | undefined;
  sort?: readonly GroupSort[] | undefined;
  timeZone: string;
}

// 🧩 Component

/**
 * Renders the events as a table, a row each with the columns picked, nested under groups that open and close.
 */
export function Table(properties: Readonly<TableProperties>): ReactNode {
  const {
    anchor,
    className,
    columns: columnIds = NO_COLUMNS,
    events,
    facets,
    firstPosition,
    groupColors,
    grouping,
    groupOrder,
    lastDay,
    onColumnsChange,
    onNavigationChange,
    onRangeChange,
    onSortChange,
    sort,
    timeZone,
  } = properties;

  // 🪝 Hooks
  const { createRowColors } = useTableGroupRow();
  const { clipUnderStickyStack } = useTableSticky();
  const { createTableNavigation, getTableWidth, resolveColumns } = useTable();
  const grouped = grouping.length > 0;
  const { columns, fields } = useMemo(() => {
    const groupFields = createEventGroupFields(facets);
    const picked = resolveColumns(columnIds, groupFields);

    return {
      columns: [grouped ? GROUP_COLUMN : NUMBER_COLUMN, ...picked],
      fields: groupFields,
    };
  }, [columnIds, facets, grouped, resolveColumns]);
  const { levelIcons, more, rows, toggle } = useTableRows({
    anchor,
    events,
    fields,
    firstPosition,
    grouping,
    groupOrder,
    lastDay,
    sort,
    timeZone,
  });

  const nodeColors = useMemo(
    () => createRowColors(rows, groupColors),
    [groupColors, rows, createRowColors],
  );

  // 🏗 Setup
  const headReference = useReference<HTMLDivElement>(null);
  const bodyReference = useReference<HTMLDivElement>(null);
  const tableStyle = { width: getTableWidth(columns) };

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
      createTableNavigation({ anchor, lastDay, onRangeChange, timeZone }),
    );
  }, [
    anchor,
    lastDay,
    onNavigationChange,
    onRangeChange,
    timeZone,
    createTableNavigation,
  ]);

  // 🏁 Early Returns
  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="table"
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
