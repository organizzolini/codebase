import type { SortingFacetInput } from "../../../../../../../../../../graphql/generated/operations";
import type { FacetsGrouping } from "../../../../../../../../../calendar-frame/events-api.types";
import type { TableInputs } from "../../../../../../../../../layouts/components/layout-sections/calendar-reads.types";
import type { QueryFilterNode } from "@codebase/presentation";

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
    filter?: null | QueryFilterNode | undefined;
    grouping: FacetsGrouping;
    sort?: readonly SortingFacetInput[] | undefined;
  };
