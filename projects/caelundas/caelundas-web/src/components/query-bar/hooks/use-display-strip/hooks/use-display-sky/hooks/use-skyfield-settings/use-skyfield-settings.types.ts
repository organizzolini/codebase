import type { ConstellationListing } from "../../../../../../../calendar-frame/components/skyfield-backdrop/hooks/use-skyfield/skyfield.types";
import type { SkyfieldOverrides } from "../../../../../../../calendar-frame/components/skyfield-backdrop/hooks/use-skyfield/use-skyfield.types";
import type { SkyfieldParameters } from "./hooks/use-skyfield-parameters/use-skyfield-parameters.types";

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
