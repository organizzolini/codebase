import {
  CENTER_ALTITUDE_OFFSET_DEGREES,
  DEFAULT_OPTIONS,
} from "../../../../../../hooks/use-skyfield/skyfield.constants";

import type { SkyfieldCameraPose } from "../../../../../../hooks/use-skyfield/skyfield.types";
import type {
  SkyfieldExplorerState,
  SkyfieldViewPosition,
} from "../../use-skyfield-explorer.types";

// 🌎 Public Functions

/** Drops the write a gesture is waiting to make. */
export function cancelPendingWrite(state: SkyfieldExplorerState): void {
  clearTimeout(state.commitTimer);
  state.commitTimer = undefined;
}

/** The camera pose showing a view position. */
export function toCameraPose(
  position: Readonly<SkyfieldViewPosition>,
): SkyfieldCameraPose {
  return {
    altitudeDegrees:
      position.bottomAltitudeDegrees + CENTER_ALTITUDE_OFFSET_DEGREES,
    longitudeDegrees: position.longitudeDegrees,
    zoom:
      DEFAULT_OPTIONS.verticalFieldOfViewDegrees /
      position.verticalFieldOfViewDegrees,
  };
}

// 🔏 Private Functions
