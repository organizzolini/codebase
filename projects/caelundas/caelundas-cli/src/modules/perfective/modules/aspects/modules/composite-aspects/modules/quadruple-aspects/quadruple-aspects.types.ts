import type { Body } from "../../../../../../../ephemeris/ephemeris.types";
// 🏷️ Types
import type { AspectPhase, QuadrupleAspect } from "../../../../aspects.types";
import type { Moment } from "moment-timezone";

/**
 * Required bodies, phase, and timestamp for emitting one quadruple-aspect event.
 */
export interface GetQuadrupleAspectEventArguments {
  body1: Body;
  body2: Body;
  body3: Body;
  body4: Body;
  focalOrApexBody?: Body;
  phase: AspectPhase;
  quadrupleAspect: QuadrupleAspect;
  timestamp: Moment;
}
