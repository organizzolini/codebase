import type { CalendarEventRecord } from "../../../../../calendar-frame/events-api.types";
import type { UseSkyfieldPlaybackResult } from "../../../../components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback.types";
import type {
  SkyfieldAlmanacScanOptions,
  SkyfieldAlmanacSnapshot,
} from "../../skyfield.types";
import type { UseSkyfieldAlmanacRecordsResult } from "./hooks/use-skyfield-almanac-records/use-skyfield-almanac-records.types";

// 🏷️ Types

/**
 * What events are scanned with.
 */
export type ScanRecords = Pick<UseSkyfieldPlaybackResult, "isEventActiveAt"> &
  UseSkyfieldAlmanacRecordsResult;

/**
 * What useSkyfieldAlmanac returns.
 */
export interface UseSkyfieldAlmanacResult {
  /**
   * The almanac of events at a moment.
   */
  scanSkyfieldCalendarEvents: (
    events: readonly CalendarEventRecord[],
    timeMs: number,
    options?: Readonly<SkyfieldAlmanacScanOptions>,
  ) => SkyfieldAlmanacSnapshot;
}
