// 🏷️ Types

/** A place on the screen, in CSS pixels. */
export interface ScreenPoint {
  x: number;
  y: number;
}

/** How one frame maps the sky to the screen. */
export interface SkyfieldFrame {
  center: ScreenPoint;
  /** Farthest polar distance drawn. */
  outerPolarDegrees: number;
  pole: ScreenPoint;
  projection: SkyfieldProjectionName;
  /** Screen turn of right ascension 0h, which points up at zero. */
  rotationDegrees: number;
  /** Pixels at 90° from the pole. */
  scale: number;
  /** Screen radii the tuning view draws between; others draw everywhere. */
  starRing?: Readonly<{ inner: number; outer: number }> | undefined;
  viewport: Viewport;
  /** Multiplies star dots. */
  zoom: number;
}

/** A way of projecting the sky. */
export type SkyfieldProjectionName = "stereographic";

/** A place on the sky. */
export type SkyPoint = readonly [
  rightAscensionHours: number,
  declinationDegrees: number,
];

/** The window the sky is drawn in, in CSS pixels. */
export interface Viewport {
  height: number;
  width: number;
}
