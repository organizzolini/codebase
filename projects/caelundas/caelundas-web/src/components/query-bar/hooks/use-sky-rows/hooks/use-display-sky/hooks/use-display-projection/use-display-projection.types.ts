import type { UseSkyfieldSettingsResult } from "../use-skyfield-settings/use-skyfield-settings.types";
import type { QueryMenuNode } from "@codebase/presentation";

// 🏷️ Types

/** The link's sky settings, and what writes them. */
export type UseDisplayProjectionParameters = Pick<
  UseSkyfieldSettingsResult,
  "change" | "settings"
>;

/**
 * What useDisplayProjection returns.
 */
export interface UseDisplayProjectionResult {
  /**
   * The projections.
   */
  items: readonly QueryMenuNode[];
  /**
   * Writes a pick of one of the rows; false for any other row.
   */
  onPick: (leaf: string) => boolean;
  /**
   * The rows ticked.
   */
  picked: readonly string[];
  /**
   * The pole's row, for a polar projection alone.
   */
  poles: readonly QueryMenuNode[];
}
