import type { LayoutParameters } from "../../layout/use-layout-parameters/use-layout-parameters.types";
import type { QueryParameters } from "../../params/use-query-parameters/use-query-parameters.types";

// 🏷️ Types

/**
 * A change to the layout's keys, the all-day mode and the page.
 */
export type LayoutQueryChange = Partial<
  LayoutQueryValue &
    Pick<LayoutParameters, "layout.ad"> &
    Pick<QueryParameters, "page">
>;

/**
 * The layout, day, range end, scale and comparison the link names.
 */
export type LayoutQueryValue = Pick<
  LayoutParameters,
  "layout" | "layout.compare" | "layout.date" | "layout.end" | "layout.scale"
>;

/**
 * The link's layout keys, with the handlers that write or clear them.
 */
export interface UseLayoutQueryResult {
  /** Whether the link names none of them, so the defaults stand. */
  isDefault: boolean;
  /** Writes a change over the link, as a new history entry unless `replace`. */
  onChange: (change: LayoutQueryChange, replace?: boolean) => void;
  /** Clears every layout key, and the page, to the defaults. */
  onReset: () => void;
  /** The layout keys the link names. */
  value: LayoutQueryValue;
}
