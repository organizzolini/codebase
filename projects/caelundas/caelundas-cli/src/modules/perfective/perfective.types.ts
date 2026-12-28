// 🏷️ Types
import type {
  detectorFamilies,
  eclipsePhases,
  retrogradeBodies,
} from "./perfective.constants";
import type {
  symbolByInnerPlanetPhase,
  symbolByMartianPhase,
  symbolByOrbitalDirection,
} from "./symbol-perfective.constants";

/** One family of detectors a sweep can run. */
export type DetectorFamily = (typeof detectorFamilies)[number];

/** Eclipse obscuration: partial, total, annular, or penumbral. */
export type EclipsePhase = (typeof eclipsePhases)[number];

/** Venus's or Mercury's illumination and visibility from Earth. */
export type InnerPlanetPhase = keyof typeof symbolByInnerPlanetPhase;

/**
 * Mars's illumination and visibility from Earth; it never appears as a crescent.
 */
export type MartianPhase = keyof typeof symbolByMartianPhase;

/** Planet's apparent motion: "direct", "retrograde", or "stationary". */
export type OrbitalDirection = keyof typeof symbolByOrbitalDirection;

/** How a sweep differs from detecting everything. */
export interface PerfectiveOptions {
  /** The families to run. Defaults to all of them. */
  families?: ReadonlySet<DetectorFamily>;
}

/** Bodies that can appear retrograde: planets, not Sun or Moon. */
export type RetrogradeBody = (typeof retrogradeBodies)[number];
