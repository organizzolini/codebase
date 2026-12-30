import type { SkyfieldSkyFieldsFragment } from "../../../../../../graphql/generated/operations";
import type {
  SkyfieldAlmanacAspect,
  SkyfieldAlmanacEclipse,
} from "../../../../hooks/use-skyfield/skyfield.types";
import type {
  SkyfieldScene,
  SkyfieldSceneBody,
} from "../../skyfield-canvas.types";
import type { UseSkyfieldProjectionResult } from "./hooks/use-skyfield-projection/use-skyfield-projection.types";

// 🏷️ Types

/** A place on the screen, in CSS pixels. */
export interface ScreenPoint {
  x: number;
  y: number;
}

/** Two bodies a line joins, on screen. */
export interface SkyfieldChord<Row> {
  end: ScreenPoint;
  row: Row;
  /** Degrees between the two along the ecliptic, from 0 to 180. */
  separationDegrees: number;
  start: ScreenPoint;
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
  center: ScreenPoint;
  /** Farthest polar distance drawn. */
  outerPolarDegrees: number;
  pole: ScreenPoint;
  /** Screen turn of right ascension 0h, which points up at zero. */
  rotationDegrees: number;
  /** Pixels at 90° from the pole. */
  scale: number;
  /** Set in the zoomed-out tuning view alone. */
  tuning?: SkyfieldTuning;
  viewport: Viewport;
  /** Multiplies star dots. */
  zoom: number;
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
  /** Radius of the circle about the pole through the catalog's -45°. */
  mapEdgeRadius: number | undefined;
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
  frame: SkyfieldFrame;
  projectCoordinates: ViewProjection["projectCoordinates"];
}

/** The window the sky is drawn in, in CSS pixels. */
export interface Viewport {
  height: number;
  width: number;
}

/** The projection a view is made with. */
export type ViewProjection = Pick<
  UseSkyfieldProjectionResult,
  "computeEclipticLongitude" | "projectCoordinates" | "projectSkyPoint"
>;

/** One row of one of the sky's lists. */
type SkyRow<Key extends keyof SkyfieldSkyFieldsFragment> =
  NonNullable<SkyfieldSkyFieldsFragment[Key]> extends readonly (infer Row)[]
    ? Row
    : never;
