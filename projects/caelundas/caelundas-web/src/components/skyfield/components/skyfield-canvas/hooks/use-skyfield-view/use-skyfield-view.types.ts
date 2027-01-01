import type { SkyfieldSkyFieldsFragment } from "../../../../../../graphql/generated/operations";
import type {
  SkyfieldAlmanacAspect,
  SkyfieldAlmanacEclipse,
  SkyfieldPole,
  SkyfieldProjectionName,
} from "../../../../hooks/use-skyfield/skyfield.types";
import type {
  SkyfieldScene,
  SkyfieldSceneBody,
} from "../../skyfield-canvas.types";
import type { UseSkyfieldProjectionResult } from "./hooks/use-skyfield-projection/use-skyfield-projection.types";

// 🏷️ Types

/** A polar map's radius: `toRadius(angleShare * polar) / (2 * angleShare)`. */
export interface PolarProjection {
  /** The part of the polar angle the radius is worked out from. */
  angleShare: number;
  /** Farthest from the pole it can draw. */
  maximumPolarDegrees: number;
  /** Undoes `toRadius`. */
  toAngle: (radius: number) => number;
  toRadius: (radians: number) => number;
}

/** A place on the screen, in CSS pixels. */
export interface ScreenPoint {
  x: number;
  y: number;
}

/** Two bodies a line joins, on screen. */
export interface SkyfieldChord<Row> {
  /** Halfway along, where its badge goes. */
  middle: ScreenPoint;
  row: Row;
  /** One line, or two where a map's side edges cut it. */
  runs: readonly (readonly [start: ScreenPoint, end: ScreenPoint])[];
  /** Degrees between the two along the ecliptic, from 0 to 180. */
  separationDegrees: number;
}

/** A curve split where it leaves the sky. */
export interface SkyfieldCurve<Row> {
  row: Row;
  runs: readonly (readonly ScreenPoint[])[];
  /** Whether any of it meets the canvas. */
  visible: boolean;
}

/** How one frame maps the sky to the screen. */
export interface SkyfieldFrame {
  /** How far from its pole a polar map looks, negative past it. */
  aimDegrees: number;
  center: ScreenPoint;
  /** Declination of a cylindrical map's center line, 0 on others. */
  centerDeclinationDegrees: number;
  /** The maps a glide is between, the other fields its goal's. */
  maps?: readonly SkyfieldFrameMap[];
  /** Where the pole, the point aimed at, or the map's middle falls. */
  origin: ScreenPoint;
  /** Farthest distance from the pole drawn. */
  outerPolarDegrees: number;
  pole: SkyfieldPole;
  projection: SkyfieldProjectionName;
  /** Turn of 0h, or a tilted map's longitude 0°, up at zero. */
  rotationDegrees: number;
  /** Pixels that two radians take where the map is true to scale. */
  scale: number;
  /** How much of the sky past the map's edge is drawn at it, from 0 to 1. */
  spillShare?: number;
  /** Declination an equirectangular map is true to scale at. */
  standardParallelDegrees: number;
  /** The sky's turn about the equinoxes; the obliquity levels the ecliptic. */
  tiltDegrees: number;
  /** Set in the zoomed-out tuning view alone. */
  tuning?: SkyfieldTuning;
  viewport: Viewport;
  /** Multiplies star dots. */
  zoom: number;
}

/** One map a glide is between, and how much it counts. */
export interface SkyfieldFrameMap {
  frame: SkyfieldFrame;
  /** From 0 to 1; a glide's weights add up to 1. */
  weight: number;
}

/** Where a map ends, as distances from its origin. */
export interface SkyfieldMapEdge {
  halfHeight: number;
  halfWidth: number;
  /** An ellipse otherwise. */
  isRectangle: boolean;
  /** The line around the sky, set between maps alone. */
  outline?: readonly ScreenPoint[];
}

/** A point of the sky that shows. */
export interface SkyfieldMarked<Row> {
  point: ScreenPoint;
  row: Row;
}

/** What the zoomed-out tuning view marks. */
export interface SkyfieldTuning {
  /** The window's own frame. */
  backdrop: SkyfieldFrame;
  /** Screen radii the stars are drawn between. */
  inner: number;
  outer: number;
}

/** A sky projected onto the screen. */
export interface SkyfieldView {
  apsides: readonly SkyfieldMarked<SkyRow<"solarApsides">>[];
  aspects: readonly SkyfieldChord<SkyfieldAlmanacAspect>[];
  bodies: readonly SkyfieldMarked<SkyfieldSceneBody>[];
  borders: readonly SkyfieldCurve<SkyRow<"constellationBoundaries">>[];
  divisionLabels: readonly SkyfieldMarked<SkyRow<"wheelDivisions">>[];
  eclipses: readonly SkyfieldChord<SkyfieldAlmanacEclipse>[];
  ecliptic: readonly SkyfieldCurve<unknown>[];
  figures: readonly SkyfieldCurve<SkyRow<"constellationSegments">>[];
  /** The frame it was projected on. */
  frame: SkyfieldFrame;
  hexadecans: readonly SkyfieldCurve<unknown>[];
  mapEdge: SkyfieldMapEdge;
  /** The Moon's angle east of the Sun, if both show. */
  moonPhaseDegrees: number | undefined;
  seasonArc: readonly SkyfieldCurve<{ color: string }>[];
  seasonLabels: readonly SkyfieldMarked<SkyRow<"seasonLabels">>[];
  signBoundaries: readonly SkyfieldCurve<unknown>[];
  signLabels: readonly SkyfieldMarked<SkyRow<"signLabels">>[];
  signPortionLabels: readonly SkyfieldMarked<SkyRow<"signPortionLabels">>[];
  spokes: readonly SkyfieldCurve<SkyRow<"wheelDivisions">>[];
  stars: {
    /** Interleaved x and y, NaN where a star is not drawn. */
    points: Float64Array;
    rows: SkyfieldSkyFieldsFragment["stars"];
  };
  subdivisions: readonly SkyfieldCurve<unknown>[];
}

/** A place on the sky. */
export type SkyPoint = readonly [
  rightAscensionHours: number,
  declinationDegrees: number,
];

/** What a sky is projected from. */
export interface UseSkyfieldViewProperties {
  frame: SkyfieldFrame;
  scene: SkyfieldScene;
}

/** The sky on screen. */
export interface UseSkyfieldViewResult {
  view: SkyfieldView;
}

/** A frame, and how sky coordinates fall on it. */
export interface ViewPlane {
  cutAtSeam: ViewProjection["cutAtSeam"];
  frame: SkyfieldFrame;
  projectCoordinates: ViewProjection["projectCoordinates"];
  projectCurve: ViewProjection["projectCurve"];
}

/** The window the sky is drawn in, in CSS pixels. */
export interface Viewport {
  height: number;
  width: number;
}

/** The projection a view is made with. */
export type ViewProjection = Pick<
  UseSkyfieldProjectionResult,
  | "computeEclipticLongitude"
  | "computeMapEdge"
  | "cutAtSeam"
  | "projectCoordinates"
  | "projectCurve"
>;

/** One row of one of the sky's lists. */
type SkyRow<Key extends keyof SkyfieldSkyFieldsFragment> =
  NonNullable<SkyfieldSkyFieldsFragment[Key]> extends readonly (infer Row)[]
    ? Row
    : never;
