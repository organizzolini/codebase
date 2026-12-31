// 🏷️ Types

import type {
  SkyfieldInput,
  SkyfieldSkyFieldsFragment,
} from "../../../../graphql/generated/operations";
import type {
  SkyfieldBodyDetail,
  SkyfieldPole,
  SkyfieldProjectionName,
} from "./skyfield.types";
import type { QueryFilterRule } from "@codebase/presentation";

/** A sky the API answered. */
export interface SkyfieldCommitted {
  bodies: readonly SkyfieldBodyDetail[];
  /** Whether the Skyfield layout asked for it, rather than the backdrop. */
  interactive: boolean;
  sky: SkyfieldSkyFieldsFragment;
}

/** What the sky is asked for and drawn with. */
export type SkyfieldOptions = Omit<
  SkyfieldOverrides,
  "constellationCards" | "skyOpacity" | "starCards"
> & {
  /** The first and last day of the events behind a layout. */
  days?: readonly [string, string] | undefined;
  /** Calendar filter used client-side to scan loaded `calendarEvents`. */
  filter?: readonly QueryFilterRule[] | undefined;
  /** Bodies the focus keeps plotted after their events end. */
  focusBodySlugs?: readonly string[] | undefined;
  /** The Skyfield layout, rather than the backdrop behind another. */
  interactive: boolean;
  /** The `YYYY-MM-DD` day drawn: the filter's first, or the first a layout shows. */
  skyDate?: string | undefined;
};

/**
 * The backdrop's settings, with the link's `skyfield.*` keys applied.
 */
export interface SkyfieldOverrides {
  backgroundBottomColor: string;
  backgroundTopColor: string;
  bottomAltitudeDegrees: number;
  /** `skyfield.boundaries=false` hides the constellation boundaries. */
  boundaries: boolean;
  boundaryColor: string;
  boundaryOpacity: number;
  boundaryWidth: number;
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
  lineColor: string;
  lineOpacity: number;
  /** `skyfield.lines=false` hides the constellation lines. */
  lines: boolean;
  lineWidth: number;
  longitudeDegrees: number;
  /** `skyfield=off` removes the backdrop. */
  off: boolean;
  pixelsPerSecond: number;
  /** The pole in the middle of the map. */
  pole: SkyfieldPole;
  projection: SkyfieldProjectionName;
  /**
   * The `skyfield.line*`, `ecliptic*` and `boundary*` keys whose values could not be read, so they fell back
   * to their defaults.
   */
  rejectedKeys: readonly string[];
  /** Whether zodiac sign divisions extend across the entire sky like a pie. */
  signPie: boolean;
  /** `skyfield.opacity`: how opaque the whole sky is drawn, from 0 to 1. */
  skyOpacity: number;
  /** Declination an equirectangular map is true to scale at. */
  standardParallelDegrees: number;
  /** Whether star hover info cards are enabled in the Skyfield layout. */
  starCards: boolean;
  /** Whether catalog stars are drawn on the skyfield. Defaults to true. */
  stars: boolean;
  starScale: number;
  verticalFieldOfViewDegrees: number;
}

/** One queued skyfield fetch: a sky to draw, or a playback keyframe. */
export interface SkyfieldQueueItem {
  commitSky: boolean;
  generation: number;
  includeDetails: boolean;
  input: SkyfieldInput;
  timeMs: number | undefined;
}

/** Mutable fetch queue and generation state owned by `useSkyfield`. */
export interface SkyfieldRequestState {
  baseKey: string;
  generation: number;
  inFlight: boolean;
  lastCommittedTime: string | undefined;
  mounted: boolean;
  queue: SkyfieldQueueItem[];
}

/** The sky, and how the link draws it. */
export interface UseSkyfieldResult {
  options: SkyfieldOptions;
  /**
   * The sky to draw, or nothing while there is none.
   */
  sky: SkyfieldCommitted | undefined;
}
