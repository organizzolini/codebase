import { useCallback, useEffect, useRef as useReference } from "react";

import { useSkyfieldParameters } from "../../../../../../../../../query-bar/hooks/use-display-strip/hooks/use-display-sky/hooks/use-skyfield-settings/hooks/use-skyfield-parameters/use-skyfield-parameters";
import { subscribeLiveSkyfieldCamera } from "../../../../../../hooks/use-skyfield-overrides/skyfield-store.utilities";
import {
  formatSkyfieldTarget,
  toPoseSearch,
} from "../../../../../../hooks/use-skyfield-target/skyfield-target.utilities";

import {
  cancelPendingWrite,
  toCameraPose,
} from "./use-skyfield-pending-write.utilities";

import type { SkyfieldTarget } from "../../../../../../hooks/use-skyfield-target/use-skyfield-target.types";
import type {
  SkyfieldExplorerState,
  SkyfieldViewPosition,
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
      const search = toPoseSearch(toCameraPose(position));

      // This release is our own, not a change to drop a later gesture for.
      if (panned) {
        stateReference.current.focus = undefined;
      }

      // A zoom alone keeps the focus; anything naming the view releases it.
      change(panned ? search : { "skyfield.vFov": search["skyfield.vFov"] });
    },
    [change],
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
  }, [focusKey]);

  // 🎁 Result
  return { stateReference, writeViewPosition };
}
