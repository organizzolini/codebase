import { useSyncExternalStore } from "react";

import { roundAngle } from "../../../../../../../calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-overrides/skyfield-geometry.utilities";
import {
  getDisplayedSkyfieldCameraPose,
  subscribeSkyfieldCameraPose,
} from "../../../../../../../calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-overrides/skyfield-store.utilities";
import {
  CENTER_ALTITUDE_OFFSET_DEGREES,
  DEFAULT_OPTIONS,
  UI_SYNC_INTERVAL_MILLISECONDS,
} from "../../../../../../../calendar-frame/components/skyfield-backdrop/hooks/use-skyfield/skyfield.constants";

import type { SkyfieldCameraPose } from "../../../../../../../calendar-frame/components/skyfield-backdrop/hooks/use-skyfield/skyfield.types";
import type {
  SkyfieldSettings,
  UseSkyfieldViewedSettingsResult,
} from "./use-skyfield-viewed-settings.types";

// 🧩 Hook

/**
 * The settings the camera strips show: the link's, or while focused the camera on screen.
 */
export function useSkyfieldViewedSettings(
  settings: SkyfieldSettings,
  focused: boolean,
): UseSkyfieldViewedSettingsResult {
  // 🪝 Hooks
  // A moving camera redraws at most ten times a second, ending where it stops.
  const pose = useSyncExternalStore<SkyfieldCameraPose | undefined>(
    subscribeThrottledCameraPose,
    () => (focused ? getDisplayedSkyfieldCameraPose() : undefined),
    readServerPose,
  );

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    viewed: pose
      ? {
          ...settings,
          bottomAltitudeDegrees: roundAngle(
            pose.altitudeDegrees - CENTER_ALTITUDE_OFFSET_DEGREES,
          ),
          longitudeDegrees: pose.longitudeDegrees,
          verticalFieldOfViewDegrees: roundAngle(
            DEFAULT_OPTIONS.verticalFieldOfViewDegrees / pose.zoom,
          ),
        }
      : settings,
  };
}

// 🔏 Private Functions

/** The server has no camera to read. */
function readServerPose(): undefined {}

/** Tells of a displayed pose change at once, then at most once an interval. */
function subscribeThrottledCameraPose(listener: () => void): () => void {
  let shown = getDisplayedSkyfieldCameraPose();
  let missed = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const redraw = (): void => {
    shown = getDisplayedSkyfieldCameraPose();
    missed = false;
    listener();
    timer = setTimeout(() => {
      timer = undefined;

      if (missed) {
        redraw();
      }
    }, UI_SYNC_INTERVAL_MILLISECONDS);
  };
  const unsubscribe = subscribeSkyfieldCameraPose(() => {
    if (timer !== undefined) {
      missed = true;
    } else if (getDisplayedSkyfieldCameraPose() !== shown) {
      redraw();
    }
  });

  return () => {
    unsubscribe();
    clearTimeout(timer);
  };
}
