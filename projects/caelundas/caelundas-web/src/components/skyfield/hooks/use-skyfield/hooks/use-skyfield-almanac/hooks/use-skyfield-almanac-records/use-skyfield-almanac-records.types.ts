import type { CalendarEventRecord } from "../../../../../../../calendar-frame/events-api.types";
import type { SkyfieldAlmanacScanState } from "../../../../skyfield.types";

// 🏷️ Types

/**
 * What useSkyfieldAlmanacRecords returns.
 */
export interface UseSkyfieldAlmanacRecordsResult {
  /**
   * Adds the bodies the filters allow.
   */
  addAllowedBodySlugs: (
    state: SkyfieldAlmanacScanState,
    slugs: readonly string[],
  ) => void;
  /**
   * Records an event's aspect chords.
   */
  recordAspectChords: (
    state: SkyfieldAlmanacScanState,
    event: Readonly<CalendarEventRecord>,
    bodySlugs: readonly string[],
  ) => void;
  /**
   * Records motion and dignity overlays.
   */
  recordBodyEvents: (
    state: SkyfieldAlmanacScanState,
    event: Readonly<CalendarEventRecord>,
    context: Readonly<{ activeMs: number; bodySlugs: readonly string[] }>,
  ) => void;
  /**
   * Records phases, apsides and eclipses.
   */
  recordLuminaryEvents: (
    state: SkyfieldAlmanacScanState,
    event: Readonly<CalendarEventRecord>,
  ) => void;
  /**
   * Records signs and wheel tokens.
   */
  recordSignAndWheelAttributes: (
    state: SkyfieldAlmanacScanState,
    event: Readonly<CalendarEventRecord>,
  ) => void;
}
