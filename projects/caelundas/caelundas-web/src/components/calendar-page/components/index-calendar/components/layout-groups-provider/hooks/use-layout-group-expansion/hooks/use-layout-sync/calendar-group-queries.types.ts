import type { SortLevelInput } from "../../../../../../../../../../graphql/generated/operations";
import type {
  EventFilterGroupInput,
  EventGroupLevelInput,
} from "../../../../../../../../../calendar-frame/events-api.types";
import type { TableInputs } from "../../../../../../../../../layouts/components/layout-sections/calendar-reads.types";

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
     * Groupable parent tag keys for scoping default all-tags levels.
     */
    groupableParents?: readonly string[] | undefined;
    grouping: readonly EventGroupLevelInput[];
    sort?: readonly SortLevelInput[] | undefined;
  };
