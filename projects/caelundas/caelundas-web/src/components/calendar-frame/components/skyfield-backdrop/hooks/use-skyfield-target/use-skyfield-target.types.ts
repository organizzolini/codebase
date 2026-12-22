import type { SkyfieldBodyPoint } from "../use-skyfield-camera/use-skyfield-camera.types";
import type {
  SkyfieldConstellationDetail,
  SkyfieldEquatorialPoint,
} from "../use-skyfield/skyfield.types";

// 🏷️ Types

/**
 * What placing a target on screen needs beyond finding it.
 */
export interface SkyfieldFramingContext extends SkyfieldLocateContext {
  /** The angle on screen now. */
  siderealDegrees: number;
  viewport: { height: number; width: number };
}

/**
 * What finding a target on the sky needs.
 */
export interface SkyfieldLocateContext {
  /** Drawn positions, on the sky's plane. */
  bodies: ReadonlyMap<string, SkyfieldBodyPoint>;
  constellations: readonly SkyfieldConstellationDetail[];
  findStar: (hipparcosNumber: number) => SkyfieldEquatorialPoint | undefined;
  referenceScale: number;
}

/**
 * Something on the skyfield the view can stay centered on.
 */
export type SkyfieldTarget =
  | {
      bodySlugs: readonly string[];
      kind: "aspect";
      slug: string;
    }
  | {
      hipparcosNumber: number;
      kind: "star";
    }
  | {
      kind: "apsis";
      slug: "aphelion" | "perihelion";
    }
  | {
      kind: "body" | "constellation" | "division" | "season" | "sign";
      slug: string;
    }
  | {
      kind: "eclipse";
      slug: "lunar" | "solar";
    }
  | {
      kind: "sky";
      slug: "whole";
    };

/**
 * The link's focus target and how to change it.
 */
export interface UseSkyfieldTargetResult {
  /** Removes the focus, writing the current view so it stays. */
  clear: () => void;
  /** Writes the target, leaving the view to the camera. */
  focus: (target: SkyfieldTarget) => void;
  /** The target the link names, if it parses. */
  target: SkyfieldTarget | undefined;
}
