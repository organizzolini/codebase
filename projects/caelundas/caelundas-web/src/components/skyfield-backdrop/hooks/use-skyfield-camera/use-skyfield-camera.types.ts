import type { RefObject as ReferenceObject } from "react";

// 🏷️ Types

/** Smoothly animated camera coordinates over the full sky dome. */
export interface SkyfieldCameraState {
  active: boolean;
  altitudeDegrees: number;
  longitudeDegrees: number;
  zoom: number;
}

/** Inputs for the skyfield camera animator. */
export interface UseSkyfieldCameraProperties {
  sky: string | undefined;
}

/** Ref to attach to the SVG wrapper inside SkyfieldBackdrop. */
export interface UseSkyfieldCameraResult {
  contentRef: ReferenceObject<HTMLDivElement | null>;
}
