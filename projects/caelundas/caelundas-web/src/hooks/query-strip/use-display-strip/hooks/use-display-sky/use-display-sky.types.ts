import type { QueryMenuInput } from "../../../../query/use-query-menu-tree/use-query-menu-tree.types";
import type { UseSkyfieldControlsResult } from "../../../../skyfield/use-skyfield/hooks/use-skyfield-controls/use-skyfield-controls.types";
import type { UseSkyfieldSettingsResult } from "../../../../skyfield/use-skyfield/hooks/use-skyfield-settings/use-skyfield-settings.types";
import type { CascaderNode } from "@codebase/presentation";

// 🏷️ Types

/** What a Skyfield row reads of the link and writes to it. */
export interface SkyTools {
  controls: UseSkyfieldControlsResult;
  sky: UseSkyfieldSettingsResult;
}

/**
 * What the Display menu holds of the Skyfield: its branch, inputs, ticks and the writing of a pick.
 */
export interface UseDisplaySkyResult {
  /**
   * The slider and color rows of the Skyfield, by link key.
   */
  inputs: Readonly<Record<string, QueryMenuInput>>;
  /**
   * The Skyfield branch, its switches, figures and settings beneath it.
   */
  item: CascaderNode;
  /**
   * Writes a pick of a Skyfield row to the link; false for any other row.
   */
  onPick: (leaf: string) => boolean;
  /**
   * The Skyfield rows ticked: switches, the figures choice and each figure.
   */
  value: readonly string[];
}
