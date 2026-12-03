import type { SkyfieldParameters as SkyfieldParameters } from "../../../use-skyfield-params/use-skyfield-params.types";
import type { ConstellationListing } from "../../skyfield.types";
import type { SkyfieldOverrides } from "../../use-skyfield.types";

// 🏷️ Types

/**
 * What useSkyfieldSettings returns.
 */
export interface UseSkyfieldSettingsResult {
  /**
   * Writes a change to the link's sky keys, replacing the history entry; a
   * key set to undefined is removed.
   */
  change: (next: Partial<SkyfieldParameters>) => void;
  /**
   * Every constellation the database holds, by name, for the figure picker;
   * empty until they load.
   */
  constellations: readonly ConstellationListing[];
  /**
   * The sky's settings as the link sets them, each defaulted where absent.
   */
  settings: SkyfieldOverrides;
}
