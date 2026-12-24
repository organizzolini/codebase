import type {
  SkyfieldCameraState,
  SkyfieldMotionState,
} from "../../use-skyfield-camera.types";
import type { RefObject as ReferenceObject } from "react";

// 🏷️ Types

/** Inputs for the skyfield motion state. */
export interface UseSkyfieldMotionProperties {
  target: SkyfieldCameraState;
}

/** The sky's live animation state. */
export interface UseSkyfieldMotionResult {
  motionReference: Readonly<ReferenceObject<SkyfieldMotionState>>;
}
