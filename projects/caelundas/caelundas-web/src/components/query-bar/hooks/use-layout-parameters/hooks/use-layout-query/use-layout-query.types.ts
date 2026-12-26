import type { LayoutParameters } from "../../use-layout-parameters.types";
import type { LinkDays } from "../use-layout/use-layout.types";
import type { QueryParameters } from "./calendar-search.types";

// 🏷️ Types

/**
 * A change to the layout's keys, the page and the days shown.
 */
export type LayoutQueryChange = Partial<
  Pick<LayoutParameters, "display" | "layout"> &
    Pick<QueryParameters, "page"> & {
      /** Two days or a period's word, written as the filter's date rule. */
      dates: LinkDays;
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
 * The link's layout keys, with the handler that writes them.
 */
export interface UseLayoutQueryResult {
  /** Writes a change; a new history entry unless `replace`. */
  onChange: (change: LayoutQueryChange, replace?: boolean) => void;
  /** The layout keys the link names. */
  value: LayoutQueryValue;
}
