import { useCallback, useEffect, useRef as useReference } from "react";

import { useSkyfieldGeometry } from "../../../../../../hooks/use-skyfield-overrides/hooks/use-skyfield-geometry/use-skyfield-geometry";
import { useSkyfieldParameters } from "../../../../../../hooks/use-skyfield-parameters/use-skyfield-parameters";
import { useSkyfieldStore } from "../../../../../../hooks/use-skyfield-store/use-skyfield-store";
import { useSkyfieldTargetLinks } from "../../../../../../hooks/use-skyfield-target/hooks/use-skyfield-target-links/use-skyfield-target-links";
import {
  CENTER_ALTITUDE_OFFSET_DEGREES,
  DEFAULT_OPTIONS,
} from "../../../../../../hooks/use-skyfield/skyfield.constants";

import type { SkyfieldTarget } from "../../../../../../hooks/use-skyfield-target/use-skyfield-target.types";
import type { SkyfieldCameraPose } from "../../../../../../hooks/use-skyfield/skyfield.types";
import type {
  SkyfieldExplorerState,
  SkyfieldViewPosition,
  WriteSkyfieldViewPosition,
} from "../../use-skyfield-explorer.types";
import type { UseSkyfieldPendingWriteResult } from "./use-skyfield-pending-write.types";

// 🧩 Hook

/**
 * Holds the gesture in progress, and drops its delayed write once the focus changes elsewhere.
 */
export function useSkyfieldPendingWrite(
  settings: Readonly<SkyfieldViewPosition>,
  target: SkyfieldTarget | undefined,
): UseSkyfieldPendingWriteResult {
  // 🪝 Hooks
  const { change } = useSkyfieldParameters();
  const { formatSkyfieldTarget, toPoseSearch } = useSkyfieldTargetLinks();
  const { roundAngle, wrapLongitude } = useSkyfieldGeometry();
  const { subscribeLiveSkyfieldCamera } = useSkyfieldStore();
  const focusKey = target && formatSkyfieldTarget(target);
  const stateReference = useReference<SkyfieldExplorerState>({
    commitTimer: undefined,
    dismissing: false,
    dragOrigin: null,
    focus: focusKey,
    panned: false,
    pending: {
      bottomAltitudeDegrees: settings.bottomAltitudeDegrees,
      longitudeDegrees: settings.longitudeDegrees,
      verticalFieldOfViewDegrees: settings.verticalFieldOfViewDegrees,
    },
  });

  // 🏗 Setup

  // 💪 Handlers
  const writeViewPosition = useCallback(
    (position: Readonly<SkyfieldViewPosition>, panned: boolean): void => {
      const search = toPoseSearch(
        { roundAngle, wrapLongitude },
        toCameraPose(position),
      );

      // This release is our own, not a change to drop a later gesture for.
      if (panned) {
        stateReference.current.focus = undefined;
      }

      // A zoom alone keeps the focus; anything naming the view releases it.
      change(panned ? search : { "skyfield.vFov": search["skyfield.vFov"] });
    },
    [change, roundAngle, toPoseSearch, wrapLongitude],
  );

  // ♻️ Lifecycle
  useEffect(
    () => () => {
      cancelPendingWrite(stateReference.current);
    },
    [],
  );

  // A focus changed or picked again elsewhere outdates the waiting write.
  useEffect(() => {
    const state = stateReference.current;

    if (state.focus !== focusKey) {
      state.focus = focusKey;
      cancelPendingWrite(state);
    }

    return subscribeLiveSkyfieldCamera((_pose, gesture) => {
      if (gesture === "follow") {
        cancelPendingWrite(state);
      }
    });
  }, [focusKey, subscribeLiveSkyfieldCamera]);

  // 🎁 Result
  return {
    cancelPendingWrite,
    stateReference,
    toCameraPose,
    writePending,
    writeViewPosition,
  };
}

// 🔏 Private Functions

/** Drops the write a gesture is waiting to make. */
function cancelPendingWrite(state: SkyfieldExplorerState): void {
  clearTimeout(state.commitTimer);
  state.commitTimer = undefined;
}

/** The camera pose showing a view position. */
function toCameraPose(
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
function writePending(
  state: SkyfieldExplorerState,
  writeViewPosition: WriteSkyfieldViewPosition,
): void {
  if (state.commitTimer !== undefined) {
    cancelPendingWrite(state);
    writeViewPosition(state.pending, state.panned);
  }
}
