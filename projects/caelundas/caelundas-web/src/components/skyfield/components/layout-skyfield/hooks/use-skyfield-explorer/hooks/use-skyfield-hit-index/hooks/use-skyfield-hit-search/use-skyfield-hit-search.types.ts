import type { SkyfieldTarget } from "../../../../../../../../hooks/use-skyfield-target/use-skyfield-target.types";
import type { ScreenPoint } from "../../../../../../../skyfield-canvas/hooks/use-skyfield-view/use-skyfield-view.types";
import type { SkyfieldCandidate } from "../../../use-skyfield-hover/use-skyfield-hover.types";
import type {
  SkyfieldHitIndex,
  SkyfieldHitItem,
} from "../../use-skyfield-hit-index.types";

// 🏷️ Types

/**
 * What useSkyfieldHitSearch returns.
 */
export interface UseSkyfieldHitSearchResult {
  /**
   * Buckets the dots by cell.
   */
  buildSkyfieldHitIndex: (
    items: readonly SkyfieldHitItem[],
    cellSize: number,
  ) => SkyfieldHitIndex;
  /**
   * What a point lands on.
   */
  findSkyfieldHit: (
    index: SkyfieldHitIndex,
    point: ScreenPoint,
    radius: number,
  ) => SkyfieldHitItem | undefined;
  /**
   * The nearest candidate.
   */
  pickNearest: <Found>(
    candidates: readonly Readonly<SkyfieldCandidate<Found>>[],
    tie: number,
  ) => Found | undefined;
  /**
   * The renderer's highlight key.
   */
  readSkyfieldHitHighlight: (item: SkyfieldHitItem) => string | undefined;
  /**
   * The target a click names.
   */
  readSkyfieldHitTarget: (item: SkyfieldHitItem) => SkyfieldTarget | undefined;
}
