import {
  CENTER_ALTITUDE_OFFSET_DEGREES,
  DEFAULT_OPTIONS,
} from "../../../../../../hooks/use-skyfield/skyfield.constants";

import type { SkyfieldCameraPose } from "../../../../../../hooks/use-skyfield/skyfield.types";
import type {
  SkyfieldExplorerState,
  SkyfieldViewPosition,
  WriteSkyfieldViewPosition,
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

/** Writes what a gesture previewed now, rather than when its wait ends. */
export function writePending(
  state: SkyfieldExplorerState,
  writeViewPosition: WriteSkyfieldViewPosition,
): void {
  if (state.commitTimer !== undefined) {
    cancelPendingWrite(state);
    writeViewPosition(state.pending, state.panned);
  }
}

// 🔏 Private Functions
