import type { UseSkyfieldGeometryResult } from "../../../../../../hooks/use-skyfield-overrides/hooks/use-skyfield-geometry/use-skyfield-geometry.types";
import type { UseSkyfieldStoreResult } from "../../../../../../hooks/use-skyfield-store/use-skyfield-store.types";
import type {
  SkyfieldHoverCardTarget,
  SkyfieldHoverCardView,
} from "../../../../../../hooks/use-skyfield/skyfield.types";
import type { UseSkyfieldRingsResult } from "../../../../../skyfield-canvas/hooks/use-skyfield-bodies/hooks/use-skyfield-rings/use-skyfield-rings.types";
import type { UseSkyfieldMarksResult } from "../../../../../skyfield-canvas/hooks/use-skyfield-marks/use-skyfield-marks.types";

// 🏷️ Types

/**
 * What a card is formatted with.
 */
export type CardReads = Pick<UseSkyfieldGeometryResult, "clampCardPosition"> &
  Pick<UseSkyfieldRingsResult, "resolveSkyfieldOutline"> &
  Pick<UseSkyfieldStoreResult, "getSkyfieldAlmanac">;

/**
 * What useSkyfieldHoverCardView returns.
 */
export interface UseSkyfieldHoverCardViewResult {
  /**
   * The card's lines, or nothing to show.
   */
  formatSkyfieldHoverCard: (
    target: Readonly<SkyfieldHoverCardTarget>,
  ) => SkyfieldHoverCardView | undefined;
  /**
   * An event label's symbols and words.
   */
  splitEventLabelSymbols: UseSkyfieldMarksResult["splitEventLabelSymbols"];
}
