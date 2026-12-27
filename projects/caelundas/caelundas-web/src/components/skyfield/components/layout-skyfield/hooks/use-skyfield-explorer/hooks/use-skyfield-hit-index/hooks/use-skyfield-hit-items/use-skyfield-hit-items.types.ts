import type { SkyfieldConstellationDetail } from "../../../../../../../../hooks/use-skyfield/skyfield.types";
import type { SkyfieldLabelBox } from "../../../../../../../skyfield-canvas/hooks/use-skyfield-shapes/use-skyfield-shapes.types";
import type { SkyfieldView } from "../../../../../../../skyfield-canvas/hooks/use-skyfield-view/use-skyfield-view.types";
import type {
  SkyfieldHitItem,
  SkyfieldHitOptions,
} from "../../use-skyfield-hit-index.types";

// 🏷️ Types

/**
 * What useSkyfieldHitItems returns.
 */
export interface UseSkyfieldHitItemsResult {
  /**
   * The constellation a key names.
   */
  findConstellation: (
    constellations: readonly SkyfieldConstellationDetail[],
    key: string,
  ) => SkyfieldConstellationDetail | undefined;
  /**
   * Everything a pointer can land on.
   */
  listSkyfieldHitItems: (
    view: SkyfieldView,
    labels: readonly SkyfieldLabelBox[],
    options: Readonly<SkyfieldHitOptions>,
  ) => readonly SkyfieldHitItem[];
}
