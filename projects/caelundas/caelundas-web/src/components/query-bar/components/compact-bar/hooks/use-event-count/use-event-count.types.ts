import type { LayoutQueryValue } from "../../../../hooks/use-layout-parameters/hooks/use-layout-query/use-layout-query.types";

// 🏷️ Types

/** The link's keys that say which events are shown. */
export type UseEventCountProperties = Pick<
  LayoutQueryValue,
  "filtering" | "layout"
>;

/**
 * The words that say how many events the link shows.
 */
export interface UseEventCountResult {
  /** `Show 1,234 events`, or `Show events` until they are counted. */
  showLabel: string;
}
