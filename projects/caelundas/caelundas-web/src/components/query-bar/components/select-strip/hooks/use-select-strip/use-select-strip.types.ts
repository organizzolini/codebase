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
