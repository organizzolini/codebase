import type { SortingFacetInput } from "../../../../../../graphql/generated/operations";
import type { CalendarEventRecord } from "../../../../../calendar-frame/events-api.types";
import type { GridLayoutName } from "../../../../../query-bar/hooks/use-layout-parameters/layout-names.types";
import type { QueryFilterRule } from "@codebase/presentation";

// 🏷️ Types

/**
 * The period shown, its events, and how its neighbors are read.
 */
export interface UseNearWeeksProperties {
  anchor: Date;
  /**
   * Colors a read event as the loaded ones are.
   */
  colorOf?: ((event: CalendarEventRecord) => null | string) | undefined;
  /**
   * The loaded events of the period shown.
   */
  events: readonly CalendarEventRecord[];
  filter?: readonly QueryFilterRule[] | undefined;
  layout: GridLayoutName;
  /**
   * The link's sort, which orders each week's events.
   */
  sort?: readonly SortingFacetInput[] | undefined;
}

/**
 * The days drawn around the period shown, and their events.
 */
export interface UseNearWeeksResult {
  /**
   * The first and last day drawn, as `YYYY-MM-DD`.
   */
  days: readonly [string, string];
  /**
   * Why a week could not be read; null when none failed.
   */
  error: Error | null;
  events: readonly CalendarEventRecord[];
  /**
   * The Sundays of the weeks still to be read.
   */
  pending: ReadonlySet<string>;
  /**
   * Reads the weeks that failed again.
   */
  retry: () => void;
}
