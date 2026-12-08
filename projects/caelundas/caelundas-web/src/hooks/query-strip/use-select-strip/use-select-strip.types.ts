import type { QueryStripModel } from "../../../components/controls/query-strip/query-strip.types";
import type { StripFold } from "../../../components/querying/query-bar/components/query-strip-base/query-strip-base.types";
import type { FacetFieldsFragment } from "../../../graphql/generated/operations";
import type { LayoutName } from "../../layout/use-layout-parameters/layout-names.types";

// 🏷️ Types

/**
 * The data's facets, the fold and the layout.
 */
export interface UseSelectStripProperties {
  facets?: readonly FacetFieldsFragment[] | undefined;
  /**
   * How the strip folds; it does not when absent.
   */
  fold?: StripFold | undefined;
  layout: LayoutName;
}

/**
 * The Select strip's model.
 */
export type UseSelectStripResult = QueryStripModel;
