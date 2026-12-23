import type { FacetFieldsFragment } from "../../../../graphql/generated/operations";
import type { LayoutName } from "../../components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
import type { QueryState } from "@codebase/presentation";

// 🏷️ Types

/** The data and layout the link is read against. */
export interface UseCalendarQueryProperties {
  facets: readonly FacetFieldsFragment[];
  /** The layout drawn, which may lag the link's. */
  layout?: LayoutName | undefined;
}

/**
 * The link's query as the shared strips hold it, and its writer.
 */
export interface UseCalendarQueryResult {
  /** The table's columns in the link's order; none for the defaults. */
  columns: readonly string[] | undefined;
  /** Writes a change to the link. */
  onChange: (next: QueryState) => void;
  /** Writes the table's columns, as its heads order them. */
  onColumnsChange: (columns: readonly string[]) => void;
  /** What the link holds now. */
  value: QueryState;
}
