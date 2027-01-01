import type { SortingFacetInput } from "../../../../../../../../graphql/generated/operations";
import type { SortWrite } from "../../../../../../../calendar-frame/events-api.types";

// 🏷️ Types

/** The handlers, column ids and sorts a header's actions use. */
export interface HeaderActionContext {
  ids: readonly string[];
  onColumnsChange?: ((columns: readonly string[]) => void) | undefined;
  onSortChange?: SortWrite | undefined;
  sort: readonly SortingFacetInput[];
}

/** The key and attribute a sort orders by. */
export type SortTarget = Pick<SortingFacetInput, "field">;
