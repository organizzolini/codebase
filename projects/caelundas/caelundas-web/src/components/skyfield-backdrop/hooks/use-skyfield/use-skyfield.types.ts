// 🏷️ Types

/** Settings the API draws from, plus pause state and optional date. */
export type SkyfieldDrawing = Omit<
  SkyfieldOverrides,
  "constellationCards" | "skyOpacity" | "starCards"
> & {
  paused: boolean;
  /** Optional `YYYY-MM-DD` date selected via the Skyfield Filter date picker. */
  skyDate?: string | undefined;
};

/**
 * The backdrop's settings, with the link's `skyfield.*` keys applied.
 */
export interface SkyfieldOverrides {
  /** Planetary aspect slugs selected in the link, or `undefined` to use the layout default. */
  aspects: readonly string[] | undefined;
  backgroundBottomColor: string;
  backgroundTopColor: string;
  /** Celestial body slugs selected in the link, or `undefined` to use the layout default. */
  bodies: readonly string[] | undefined;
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
  /** Zodiac sign slugs selected in the link, or `undefined` to use the layout default. */
  signs: readonly string[] | undefined;
  /** `skyfield.opacity`: how opaque the whole sky is drawn, from 0 to 1. */
  skyOpacity: number;
  /** Whether star hover info cards are enabled in the Skyfield layout. */
  starCards: boolean;
  /** Whether catalog stars are drawn on the skyfield. Defaults to true. */
  stars: boolean;
  starScale: number;
  verticalFieldOfViewDegrees: number;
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
