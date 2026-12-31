import type { SkyfieldProjectionName } from "../../../../../skyfield/hooks/use-skyfield/skyfield.types";
import type { TimelineScale } from "../../layout-names.types";
import type { LayoutParameters } from "../../use-layout-parameters.types";
import type { QueryParameters } from "./calendar-search.types";
import type { LinkDays } from "@codebase/presentation";

// 🏷️ Types

/**
 * A change to the layout's keys and days, from page one.
 */
export type LayoutQueryChange = Partial<
  Pick<LayoutParameters, "display" | "layout"> & {
    /** Two days or a period's word, written as the filter's date rule. */
    dates: LinkDays;
    /** A day to show the layout's period of. */
    day: string;
    /** The skyfield's projection to draw. */
    projection: SkyfieldProjectionName | undefined;
    /** The timeline's period to show, around `day`, else the link's days. */
    scale: TimelineScale;
  }
>;

/**
 * The layout, display and filter the link names.
 */
export type LayoutQueryValue = Pick<LayoutParameters, "display" | "layout"> &
  Pick<QueryParameters, "filtering">;

/**
 * The link's layout keys, with the handler that writes them.
 */
export interface UseLayoutQueryResult {
  /** Writes a change; a new history entry unless `replace`. */
  onChange: (change: LayoutQueryChange, replace?: boolean) => void;
  /** The layout keys the link names. */
  value: LayoutQueryValue;
}
