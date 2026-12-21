import type { RefObject as ReferenceObject } from "react";

// 🏷️ Types

/** Projected SVG coordinates for one celestial body. */
export interface SkyfieldBodyPoint {
  x: number;
  y: number;
}

/** Mounted SVG camera and spin group elements. */
export interface SkyfieldCameraGroups {
  cameraGroup: SVGElement;
  spinGroup: SVGElement;
  svg: SVGSVGElement;
}

/** Parsed projection scale, sidereal angle, and viewport size. */
export interface SkyfieldCameraMetrics {
  baseSidereal: number;
  height: number;
  referenceScale: number;
  width: number;
}

/** Smoothly animated camera coordinates over the full sky dome. */
export interface SkyfieldCameraState {
  active: boolean;
  altitudeDegrees: number;
  longitudeDegrees: number;
  zoom: number;
}

/** Mutable animation state for camera, planets, and sidereal rotation. */
export interface SkyfieldMotionState {
  appliedAspectTimeMs: number | undefined;
  camera: SkyfieldCameraState;
  currentBodies: Map<string, SkyfieldBodyPoint>;
  currentSidereal: number | undefined;
  frameId: number;
  initialized: boolean;
  lockedRangeStartMs: number | undefined;
  targetBodies: Map<string, SkyfieldBodyPoint>;
  targetCamera: SkyfieldCameraState;
  targetSidereal: number | undefined;
}

/** Inputs for the skyfield camera animator. */
export interface UseSkyfieldCameraProperties {
  sky: string | undefined;
}

/** Ref to attach to the SVG wrapper inside SkyfieldBackdrop. */
export interface UseSkyfieldCameraResult {
  contentRef: ReferenceObject<HTMLDivElement | null>;
}
