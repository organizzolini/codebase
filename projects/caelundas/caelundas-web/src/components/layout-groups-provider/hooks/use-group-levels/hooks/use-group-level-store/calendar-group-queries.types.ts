import type { TableInputs } from "../../../../../layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-event-calendar-events/hooks/use-calendar-loader/calendar-reads.types";
import type { QuerySortLevel } from "../../../../../query-bar/components/sort-strip/sort-strip.types";
import type {
  EventFilterGroupInput,
  EventGroupLevelInput,
} from "../../events-api.types";

// 🏷️ Types

/**
 * The table's inputs, plus the days, filter, grouping and sort.
 */
export type ToTableQueryOptions = Partial<TableInputs> &
  Pick<TableInputs, "hasColors" | "shown"> & {
    anchor: Date;
    /**
     * The filter as the API reads it.
     */
    filter?: EventFilterGroupInput | null | undefined;
    /**
     * Groupable parent tag keys for scoping default `tag:*` levels.
     */
    groupableParents?: readonly string[] | undefined;
    grouping: readonly EventGroupLevelInput[];
    sort?: readonly QuerySortLevel[] | undefined;
  };
