import { useSyncExternalStore } from "react";

import { roundAngle } from "../../../../../../../calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-overrides/skyfield-geometry.utilities";
import {
  getDisplayedSkyfieldCameraPose,
  subscribeSkyfieldCameraPose,
} from "../../../../../../../calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-overrides/skyfield-store.utilities";
import {
  CENTER_ALTITUDE_OFFSET_DEGREES,
  DEFAULT_OPTIONS,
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
  // Redraws only when a rounded value changes, not on every camera frame.
  const pose = useSyncExternalStore<SkyfieldCameraPose | undefined>(
    subscribeSkyfieldCameraPose,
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
