import { useCallback, useMemo, useSyncExternalStore } from "react";

import { useSkyfieldGeometry } from "../../../../../../../skyfield/hooks/use-skyfield-overrides/hooks/use-skyfield-geometry/use-skyfield-geometry";
import { useSkyfieldStore } from "../../../../../../../skyfield/hooks/use-skyfield-store/use-skyfield-store";
import {
  CENTER_ALTITUDE_OFFSET_DEGREES,
  DEFAULT_OPTIONS,
  SKYFIELD_DETAILS_STORE,
  UI_SYNC_INTERVAL_MILLISECONDS,
} from "../../../../../../../skyfield/hooks/use-skyfield/skyfield.constants";

import type { UseSkyfieldStoreResult } from "../../../../../../../skyfield/hooks/use-skyfield-store/use-skyfield-store.types";
import type { SkyfieldCameraPose } from "../../../../../../../skyfield/hooks/use-skyfield/skyfield.types";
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
  const { roundAngle, wrapLongitude } = useSkyfieldGeometry();
  const { subscribeSkyfieldCameraPose } = useSkyfieldStore();
  const getDisplayedSkyfieldCameraPose = useCallback(
    (): SkyfieldCameraPose | undefined =>
      readDisplayedCameraPose(wrapLongitude),
    [wrapLongitude],
  );
  const subscribe = useMemo(
    () =>
      createPoseSubscription({
        getDisplayedSkyfieldCameraPose,
        subscribeSkyfieldCameraPose,
      }),
    [getDisplayedSkyfieldCameraPose, subscribeSkyfieldCameraPose],
  );
  // A moving camera redraws at most ten times a second, ending where it stops.
  const pose = useSyncExternalStore<SkyfieldCameraPose | undefined>(
    subscribe,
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

/** The throttled camera subscription, the same while its parts are. */
function createPoseSubscription(
  tools: Parameters<typeof subscribeThrottledCameraPose>[1],
): (listener: () => void) => () => void {
  return (listener) => subscribeThrottledCameraPose(listener, tools);
}

/** The camera's pose rounded for display, the same object until a rounded value changes. */
function readDisplayedCameraPose(
  wrapLongitude: (degrees: number) => number,
): SkyfieldCameraPose | undefined {
  const pose = SKYFIELD_DETAILS_STORE.cameraPose;
  const next = pose && {
    altitudeDegrees: Math.round(pose.altitudeDegrees),
    // Rounded before wrapping, which keeps one decimal and would round twice.
    longitudeDegrees: wrapLongitude(Math.round(pose.longitudeDegrees)),
    zoom: Math.round(pose.zoom * 100) / 100,
  };

  // Both are built in the same key order, so their text is their value.
  if (
    JSON.stringify(next) !==
    JSON.stringify(SKYFIELD_DETAILS_STORE.displayedCameraPose)
  ) {
    SKYFIELD_DETAILS_STORE.displayedCameraPose = next;
  }

  return SKYFIELD_DETAILS_STORE.displayedCameraPose;
}

/** The server has no camera to read. */
function readServerPose(): undefined {}

/** Tells of a displayed pose change at once, then at most once an interval. */
function subscribeThrottledCameraPose(
  listener: () => void,
  {
    getDisplayedSkyfieldCameraPose,
    subscribeSkyfieldCameraPose,
  }: Readonly<{
    getDisplayedSkyfieldCameraPose: () => SkyfieldCameraPose | undefined;
    subscribeSkyfieldCameraPose: UseSkyfieldStoreResult["subscribeSkyfieldCameraPose"];
  }>,
): () => void {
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
