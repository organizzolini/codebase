import type {
  SkyfieldBodyEventDetail,
  SkyfieldBodyOutline,
} from "../../../../../../hooks/use-skyfield/skyfield.types";
import type { SkyfieldPath } from "../../../use-skyfield-shapes/use-skyfield-shapes.types";

// 🏷️ Types

/**
 * What useSkyfieldRings returns.
 */
export interface UseSkyfieldRingsResult {
  /**
   * How far right of a body shapes reach.
   */
  computeShapesReach: (
    radius: number,
    events: readonly SkyfieldBodyEventDetail[],
  ) => number;
  /**
   * A body's dignity and synodic stage.
   */
  resolveSkyfieldOutline: (
    events: readonly SkyfieldBodyEventDetail[],
  ) => SkyfieldBodyOutline;
  /**
   * The shape one event draws about a body.
   */
  shapeEvent: (
    event: SkyfieldBodyEventDetail,
    body: Readonly<{ phaseDegrees: number | undefined; radius: number }>,
  ) => SkyfieldPath[];
  /**
   * A dignity's glow and a stage's polygon.
   */
  shapeOutline: (
    radius: number,
    events: readonly SkyfieldBodyEventDetail[],
  ) => SkyfieldPath[];
}
