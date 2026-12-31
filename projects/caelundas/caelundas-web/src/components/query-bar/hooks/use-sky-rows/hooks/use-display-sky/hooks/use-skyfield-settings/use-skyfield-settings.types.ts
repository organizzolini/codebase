import type { SkyfieldParameters } from "../../../../../../../skyfield/hooks/use-skyfield-parameters/use-skyfield-parameters.types";
import type { SkyfieldOverrides } from "../../../../../../../skyfield/hooks/use-skyfield/use-skyfield.types";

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
   * The sky's settings as the link sets them, each defaulted where absent.
   */
  settings: SkyfieldOverrides;
}
