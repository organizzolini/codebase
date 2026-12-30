import type { SkyfieldProjectionFamily } from "../../../../../skyfield/hooks/use-skyfield/skyfield.types";
import type { UseSkyfieldControlsResult } from "./hooks/use-skyfield-controls/use-skyfield-controls.types";
import type { UseSkyfieldSettingsResult } from "./hooks/use-skyfield-settings/use-skyfield-settings.types";
import type { QueryMenuNode } from "@codebase/presentation";

// 🏷️ Types

/** What a Skyfield row reads of the link and writes to it. */
export interface SkyTools {
  controls: UseSkyfieldControlsResult;
  /** The shape of the map drawn. */
  family: SkyfieldProjectionFamily;
  sky: UseSkyfieldSettingsResult;
}

/**
 * What the Display menu holds of the Skyfield.
 */
export interface UseDisplaySkyResult {
  /**
   * The Skyfield branch, its switches, figures and settings beneath it.
   */
  item: QueryMenuNode;
  /**
   * Writes a pick of a Skyfield row to the link; false for any other row.
   */
  onPick: (leaf: string) => boolean;
  /**
   * The Skyfield rows ticked: switches, the figures choice and each figure.
   */
  value: readonly string[];
}
