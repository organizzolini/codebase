import type { GroupSort } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-tree/event-group-tree.types";
import type { QueryParameters } from "../../use-query-params.types";

// 🌎 Public Functions

/**
 * The link change for a sort: none is the default, and the first page returns.
 */
export function toSortChange(
  sort: readonly GroupSort[] | undefined,
): Partial<QueryParameters> {
  return { page: undefined, sort: sort?.length === 0 ? undefined : sort };
}
