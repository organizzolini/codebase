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
  /** How the constellations' borders are stroked. */
  boundaries: readonly QueryMenuNode[];
  /** How the ecliptic is stroked. */
  ecliptic: readonly QueryMenuNode[];
  /** How the constellations' lines are stroked. */
  lines: readonly QueryMenuNode[];
  /**
   * Writes a pick of a switch to the link.
   */
  onPick: (leaf: string) => void;
  /** The parallel an even grid keeps true; none for another map. */
  parallel: readonly QueryMenuNode[];
  /** The projection and pole ticked. */
  picked: readonly string[];
  /** A polar map's poles to pick; none for another map. */
  poles: readonly QueryMenuNode[];
  /** The projections to pick. */
  projection: readonly QueryMenuNode[];
  /** Puts every setting back to its default. */
  reset: QueryMenuNode;
  /** How the stars are drawn. */
  stars: readonly QueryMenuNode[];
}
