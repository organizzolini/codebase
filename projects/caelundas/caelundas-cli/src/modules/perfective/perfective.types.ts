// 🏷️ Types
import type {
  detectorFamilies,
  eclipsePhases,
  retrogradeBodies,
} from "./perfective.constants";
import type {
  symbolByMartianPhase,
  symbolByMercurianPhase,
  symbolByOrbitalDirection,
  symbolByVenusianPhase,
} from "./symbol-perfective.constants";

/** One family of detectors a sweep can run. */
export type DetectorFamily = (typeof detectorFamilies)[number];

/** Eclipse obscuration: partial, total, annular, or penumbral. */
export type EclipsePhase = (typeof eclipsePhases)[number];

/**
 * Mars's illumination and visibility from Earth; it never appears as a crescent.
 */
export type MartianPhase = keyof typeof symbolByMartianPhase;

/**
 * Mercury's illumination and visibility from Earth, cycling faster than Venus's phases.
 */
export type MercurianPhase = keyof typeof symbolByMercurianPhase;

/** Planet's apparent motion: "direct", "retrograde", or "stationary". */
export type OrbitalDirection = keyof typeof symbolByOrbitalDirection;

/** How a sweep differs from detecting everything. */
export interface PerfectiveOptions {
  /** The families to run. Defaults to all of them. */
  families?: ReadonlySet<DetectorFamily>;
}

/** Bodies that can appear retrograde: planets, not Sun or Moon. */
export type RetrogradeBody = (typeof retrogradeBodies)[number];

/** Venus's eight-year cycle as morning or evening star. */
export type VenusianPhase = keyof typeof symbolByVenusianPhase;
