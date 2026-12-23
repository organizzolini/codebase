// 🏷️ Types

import type {
  SkyfieldInput,
  SkyfieldMeasurementsFieldsFragment,
  SkyfieldSkyFieldsFragment,
} from "../../../../../../graphql/generated/operations";
import type { EventFilterQuery } from "../../../../../query-bar/components/filter-strip/hooks/use-filter-query/event-filters.types";
import type { SkyfieldBodyDetail } from "./skyfield.types";

/** The last answer the API gave. */
export interface SkyfieldBuilt {
  /** The sky to draw, when the answer carried one. */
  committed: SkyfieldCommitted | undefined;
  measurements: SkyfieldMeasurementsFieldsFragment;
}

/** A sky the API answered, with the input that asked for it. */
export interface SkyfieldCommitted {
  bodies: readonly SkyfieldBodyDetail[];
  input: SkyfieldInput;
  sky: SkyfieldSkyFieldsFragment;
}

/** Settings the API draws from, plus pause, date, and filter. */
export type SkyfieldDrawing = Omit<
  SkyfieldOverrides,
  "constellationCards" | "skyOpacity" | "starCards"
> & {
  /** Calendar filter used client-side to scan loaded `calendarEvents`. */
  filter?: EventFilterQuery | undefined;
  /** Bodies the focus keeps plotted after their events end. */
  focusBodySlugs?: readonly string[] | undefined;
  paused: boolean;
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
  /** `skyfield.boundaries=true` draws the constellation boundaries. */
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
  latitudeDegrees: number;
  lineColor: string;
  lineOpacity: number;
  /** `skyfield.lines=false` hides the constellation lines. */
  lines: boolean;
  lineWidth: number;
  longitudeDegrees: number;
  /** `skyfield=off` removes the backdrop. */
  off: boolean;
  pixelsPerSecond: number;
  /**
   * The `skyfield.line*`, `ecliptic*` and `boundary*` keys whose values could not be read, so they fell back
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
  warned: Set<string>;
}

/**
 * The hook's sky, or nothing when there is none.
 */
export interface UseSkyfieldResult {
  /**
   * The sky to draw, or nothing while there is none.
   */
  sky: SkyfieldCommitted | undefined;
}
