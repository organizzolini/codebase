// 🏷️ Types

import type { SkyfieldInput } from "../../../../graphql/generated/operations";

/** Settings the API draws from, plus pause state, filter slugs, and optional date. */
export type SkyfieldDrawing = Omit<
  SkyfieldOverrides,
  "constellationCards" | "skyOpacity" | "starCards"
> & {
  /** Planetary aspect slugs resolved from the Filter strip. */
  aspects?: readonly string[] | undefined;
  /** Celestial body slugs resolved from the Filter strip. */
  bodies?: readonly string[] | undefined;
  paused: boolean;
  /** Zodiac sign slugs resolved from the Filter strip. */
  signs?: readonly string[] | undefined;
  /** Optional `YYYY-MM-DD` start date from the Filter date range. */
  skyDate?: string | undefined;
};

/**
 * The backdrop's settings, with the link's `skyfield.*` keys applied.
 */
export interface SkyfieldOverrides {
  backgroundBottomColor: string;
  backgroundTopColor: string;
  bottomAltitudeDegrees: number;
  /** Whether constellation hover info cards are enabled in the Skyfield layout. */
  constellationCards: boolean;
  /**
   * The normalized names `skyfield.constellations` lists, with `all` and `zodiac`;
   * empty draws no figure.
   */
  constellations: readonly string[];
  debug: boolean;
  /** `skyfield.ecliptic=true` draws the ecliptic. */
  ecliptic: boolean;
  eclipticColor: string;
  eclipticOpacity: number;
  eclipticWidth: number;
  faintestMagnitude: number;
  latitudeDegrees: number;
  lineColor: string;
  lineOpacity: number;
  lineWidth: number;
  longitudeDegrees: number;
  /** `skyfield=off` removes the backdrop. */
  off: boolean;
  pixelsPerSecond: number;
  /**
   * The `skyfield.line*` keys whose values could not be read, so they fell back
   * to their defaults.
   */
  rejectedKeys: readonly string[];
  /** Whether zodiac sign divisions extend across the entire sky like a pie. */
  signPie: boolean;
  /** `skyfield.opacity`: how opaque the whole sky is drawn, from 0 to 1. */
  skyOpacity: number;
  /** Whether star hover info cards are enabled in the Skyfield layout. */
  starCards: boolean;
  /** Whether catalog stars are drawn on the skyfield. Defaults to true. */
  stars: boolean;
  starScale: number;
  verticalFieldOfViewDegrees: number;
}

/** One queued GraphQL skyfield fetch (full SVG commit or lightweight playback keyframe). */
export interface SkyfieldQueueItem {
  commitSvg: boolean;
  includeDetails: boolean;
  input: SkyfieldInput;
  timeMs: number | undefined;
}

/** Mutable fetch queue and cache state owned by `useSkyfield`. */
export interface SkyfieldRequestState {
  baseKey: string;
  fetchedTimes: Set<number>;
  inFlight: boolean;
  lastCommittedTime: string | undefined;
  mounted: boolean;
  queue: SkyfieldQueueItem[];
  warned: Set<string>;
}

/**
 * The hook's sky: SVG markup, or nothing when there is none.
 */
export interface UseSkyfieldResult {
  /**
   * The sky's SVG markup, or nothing while there is no sky to draw.
   */
  sky: string | undefined;
}
