import type {
  QueryHeading,
  QueryResultsShared,
} from "../../../../../../query-results.types";
import type { HeadingEntry } from "../../heading-list.types";

// 🏷️ Types

/** A level's headings. */
export interface UseHeadingEntriesResult {
  toHeadingEntries: (
    headings: readonly QueryHeading[] | undefined,
    level: Pick<QueryResultsShared<never>, "onChange" | "value"> & {
      path: readonly string[];
    },
  ) => HeadingEntry[];
}
