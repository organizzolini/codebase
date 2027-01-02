import type { UseSkyfieldControlsResult } from "./hooks/use-skyfield-controls/use-skyfield-controls.types";
import type { UseSkyfieldSettingsResult } from "./hooks/use-skyfield-settings/use-skyfield-settings.types";
import type { QueryMenuNode } from "@codebase/presentation";

// 🏷️ Types

/** What a Skyfield row reads of the link and writes to it. */
export interface SkyTools {
  controls: UseSkyfieldControlsResult;
  sky: UseSkyfieldSettingsResult;
}

/**
 * The Settings menu's rows for the sky's settings.
 */
export interface UseDisplaySkyResult {
  /** What only the sky behind a layout sets. */
  backdrop: readonly QueryMenuNode[];
  /** The gradient's colors. */
  background: readonly QueryMenuNode[];
  /** How constellations are stroked. */
  constellations: readonly QueryMenuNode[];
  /** How the ecliptic is stroked. */
  ecliptic: readonly QueryMenuNode[];
  /**
   * Writes a pick of a switch to the link.
   */
  onPick: (leaf: string) => void;
  /** The projection and pole ticked. */
  picked: readonly string[];
  /** The projections to pick, then the chosen one's own settings. */
  projection: readonly QueryMenuNode[];
  /** How the stars are drawn. */
  stars: readonly QueryMenuNode[];
}
