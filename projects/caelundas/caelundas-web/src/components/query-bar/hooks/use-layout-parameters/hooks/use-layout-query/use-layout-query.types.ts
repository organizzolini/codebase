import type { LayoutParameters } from "../../use-layout-parameters.types";
import type { QueryParameters } from "./calendar-search.types";

// 🏷️ Types

/**
 * A change to the layout's keys, the page and the days shown.
 */
export type LayoutQueryChange = Partial<
  Pick<LayoutParameters, "display" | "layout"> &
    Pick<QueryParameters, "page"> & {
      /** The first and last day, written as the filter's date rule. */
      dates: readonly [string, string];
      /** A day to show the layout's period of. */
      day: string;
    }
>;

/**
 * The layout, display and filter the link names.
 */
export type LayoutQueryValue = Pick<LayoutParameters, "display" | "layout"> &
  Pick<QueryParameters, "filter">;

/**
 * The link's layout keys, with the handlers that write or clear them.
 */
export interface UseLayoutQueryResult {
  /** Whether the link names none of them, so the defaults stand. */
  isDefault: boolean;
  /** Writes a change; a new history entry unless `replace`. */
  onChange: (change: LayoutQueryChange, replace?: boolean) => void;
  /** Clears every layout key, and the page, to the defaults. */
  onReset: () => void;
  /** The layout keys the link names. */
  value: LayoutQueryValue;
}
