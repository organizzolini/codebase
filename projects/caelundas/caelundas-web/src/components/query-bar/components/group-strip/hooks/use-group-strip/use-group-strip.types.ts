import type { FacetFieldsFragment } from "../../../../../../graphql/generated/operations";
import type { LayoutName } from "../../../layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
import type {
  QueryStripModel,
  StripFold,
} from "../../../query-strip/query-strip.types";

// 🏷️ Types

/**
 * The data's facets, the fold and the layout.
 */
export interface UseGroupStripProperties {
  facets: readonly FacetFieldsFragment[];
  /**
   * How the strip folds; it does not when absent.
   */
  fold?: StripFold | undefined;
  layout: LayoutName;
}

/**
 * The Group strip's model.
 */
export type UseGroupStripResult = QueryStripModel;
