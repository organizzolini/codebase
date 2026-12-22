import type {
  Body,
  CoordinateEphemeris,
} from "../../../../../ephemeris/ephemeris.types";
// 🏷️ Types
import type { Moment } from "moment-timezone";

/**
 * Three-minute longitude context for evaluating one body pair's major-aspect phase.
 */
export interface DetectAspectForBodyPairArguments {
  body1: Body;
  body2: Body;
  coordinateEphemerisByBody: Partial<Record<Body, CoordinateEphemeris>>;
  minute: Moment;
  nextMinute: Moment;
  previousMinute: Moment;
}
