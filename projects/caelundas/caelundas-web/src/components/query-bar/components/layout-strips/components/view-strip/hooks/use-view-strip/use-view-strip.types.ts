import type { QueryStripModel } from "../../../../../query-strip/query-strip.types";
import type { ViewLink } from "../../view-strip.types";

// 🏷️ Types

/**
 * The views the strip offers in its menu.
 */
export interface UseViewStripProperties {
  views: readonly ViewLink[];
}

/**
 * The View strip's model.
 */
export type UseViewStripResult = QueryStripModel;
