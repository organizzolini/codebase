// 🏷️ Types

/** HYG catalog star with a Hipparcos number, at J2000. */
export interface CatalogStar {
  colorIndex: number;
  declinationDegrees: number;
  hipparcosNumber: number;
  magnitude: number;
  /** The proper name; null for a star without one. */
  name: null | string;
  rightAscensionHours: number;
}

/** One border between two constellations, as `constellation_boundaries` stores it. */
export interface ConstellationBoundaryRow {
  firstConstellationId: string;
  /** The ordered `[rightAscensionHours, declinationDegrees]` vertices. */
  points: [number, number][];
  secondConstellationId: string;
  /** The 0-based position of the border among the pair's borders. */
  sequence: number;
}

/** Figure segment between two stars, saved with its constellation's `edges`. */
export interface ConstellationEdgeRow {
  sourceNode: number;
  targetNode: number;
}

/** A constellation with its figure's segments. */
export interface ConstellationFigureRow extends ConstellationRow {
  /** The segments of its figure; the constellation supplies their key. */
  edges: ConstellationEdgeRow[];
}

/**
 * One of the IAU constellations, as the `constellation` table stores it.
 */
export interface ConstellationRow {
  /** The IAU designation, such as `UMa`. */
  designation: string;
  /** The Latin name, such as `Ursa Major`. */
  isZodiac: boolean;
  name: string;
}

/**
 * The `skyfield` command's options, each the path or URL of a source.
 */
export interface SkyfieldCommandOptions {
  /** d3-celestial's `constellations.borders.json`. */
  borders?: string;
  /** d3-celestial's `constellations.json`. */
  constellations?: string;
  /** d3-celestial's `constellations.lines.json`. */
  lines?: string;
  /** The HYG database's CSV. */
  stars?: string;
}

/**
 * The path or URL of each of the four files the skyfield is ingested from.
 */
export type SkyfieldFiles = Required<SkyfieldCommandOptions>;

/**
 * The rows the skyfield's tables are rewritten with.
 */
export interface SkyfieldRows {
  boundaries: ConstellationBoundaryRow[];
  constellations: ConstellationFigureRow[];
  stars: CatalogStar[];
}

/**
 * The text of the four files the skyfield is ingested from.
 */
export interface SkyfieldSources {
  borders: string;
  constellations: string;
  lines: string;
  stars: string;
}

/**
 * Stars bucketed by declination to 0.1°, so matches check neighbors.
 */
export type StarIndex = ReadonlyMap<number, readonly CatalogStar[]>;
