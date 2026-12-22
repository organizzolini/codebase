import type { SkyfieldTarget } from "../use-skyfield-target/use-skyfield-target.types";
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

/** The link's camera pose, and what to follow. */
export interface SkyfieldLinkCamera extends SkyfieldCameraState {
  /** `skyfield.focus`, unread. */
  focus: string | undefined;
  /** The link's own zoom, when it writes one. */
  focusZoom: number | undefined;
}

/** Mutable animation state for camera, planets, and sidereal rotation. */
export interface SkyfieldMotionState {
  appliedAspectTimeMs: number | undefined;
  camera: SkyfieldCameraState;
  currentBodies: Map<string, SkyfieldBodyPoint>;
  currentSidereal: number | undefined;
  /** The target to stay centered on, in the Skyfield layout. */
  focus: SkyfieldTarget | undefined;
  /** The link's own zoom, replacing the target's. */
  focusZoom: number | undefined;
  /** Where the target was framed last, to move with it. */
  followPose: SkyfieldCameraState | undefined;
  frameId: number;
  initialized: boolean;
  lockedRangeStartMs: number | undefined;
  /** A pan let go of the target until the link changes. */
  released: boolean;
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
