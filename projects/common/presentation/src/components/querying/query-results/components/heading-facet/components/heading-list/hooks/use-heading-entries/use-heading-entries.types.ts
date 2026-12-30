import type { UseQuerySlicesResult } from "../../../../../../../query-link/hooks/use-query-slices/use-query-slices.types";
import type {
  QueryHeading,
  QueryResultsShared,
} from "../../../../../../query-results.types";
import type { HeadingEntry } from "../../heading-list.types";

// 🏷️ Types

/** A facet's headings. */
export interface UseHeadingEntriesResult {
  toHeadingEntries: (
    headings: readonly QueryHeading[] | undefined,
    facet: Pick<QueryResultsShared<never>, "onChange" | "value"> & {
      path: readonly string[];
    },
    withOpen: UseQuerySlicesResult["withOpen"],
  ) => HeadingEntry[];
}
