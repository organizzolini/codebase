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
 * The Display menu's rows for the sky's settings.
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
  /** The projection and the pole ticked. */
  picked: readonly string[];
  /** The selected projection's own settings. */
  projection: readonly QueryMenuNode[];
  /** How the stars are drawn. */
  stars: readonly QueryMenuNode[];
}
