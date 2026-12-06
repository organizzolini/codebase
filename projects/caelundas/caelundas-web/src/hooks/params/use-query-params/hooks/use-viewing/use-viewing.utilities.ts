import type { ViewSelection } from "../../../../../components/querying/query-bar/components/view-strip/view-strip.types";
import type { QueryParameters } from "../../use-query-params.types";

// 🌎 Public Functions

/**
 * The link change for a view: its filter, group and sort, from the first page.
 */
export function toViewChange({
  filter,
  group,
  sort,
}: Readonly<ViewSelection>): Partial<QueryParameters> {
  return { filter, group, page: undefined, sort };
}
