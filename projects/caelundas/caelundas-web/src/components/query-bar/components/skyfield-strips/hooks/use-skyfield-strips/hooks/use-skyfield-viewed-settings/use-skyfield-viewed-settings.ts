import { useMemo, useSyncExternalStore } from "react";

import {
  SKYFIELD_ALTITUDES,
  SKYFIELD_PROJECTION_FAMILIES,
} from "../../../../../../../skyfield/components/skyfield-canvas/hooks/use-skyfield-view/skyfield-projection.constants";
import { useSkyfieldGeometry } from "../../../../../../../skyfield/hooks/use-skyfield-overrides/hooks/use-skyfield-geometry/use-skyfield-geometry";
import { useSkyfieldStore } from "../../../../../../../skyfield/hooks/use-skyfield-store/use-skyfield-store";
import {
  DEFAULT_OPTIONS,
  SKYFIELD_DETAILS_STORE,
  UI_SYNC_INTERVAL_MILLISECONDS,
  WIDEST_FIELDS_OF_VIEW,
} from "../../../../../../../skyfield/hooks/use-skyfield/skyfield.constants";

import type { UseSkyfieldStoreResult } from "../../../../../../../skyfield/hooks/use-skyfield-store/use-skyfield-store.types";
import type { SkyfieldDrawnPose } from "../../../../../../../skyfield/hooks/use-skyfield/skyfield.types";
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
  const { clampNumber, roundAngle, wrapLongitude } = useSkyfieldGeometry();
  const { subscribeSkyfieldCameraPose } = useSkyfieldStore();
  // Inline closure: a callback's own frame would pass the call depth limit.
  const subscribe = useMemo(() => {
    const camera = { subscribeSkyfieldCameraPose, wrapLongitude };

    return (listener: () => void): (() => void) =>
      subscribeThrottledCameraPose(listener, camera);
  }, [subscribeSkyfieldCameraPose, wrapLongitude]);
  // A moving camera redraws at most ten times a second, ending where it stops.
  const pose = useSyncExternalStore<SkyfieldDrawnPose | undefined>(
    subscribe,
    () => (focused ? readDisplayedCameraPose(wrapLongitude) : undefined),
    readServerPose,
  );

  // 🏗 Setup
  const { maximum, minimum, offset } = SKYFIELD_ALTITUDES[settings.projection];
  // A link can ask for more than its map has, where the camera stops.
  const linked = clampNumber(
    settings.bottomAltitudeDegrees,
    minimum - offset,
    maximum - offset,
  );
  const wide = Math.min(
    settings.verticalFieldOfViewDegrees,
    WIDEST_FIELDS_OF_VIEW[SKYFIELD_PROJECTION_FAMILIES[settings.projection]],
  );
  const free =
    linked === settings.bottomAltitudeDegrees &&
    wide === settings.verticalFieldOfViewDegrees
      ? settings
      : {
          ...settings,
          bottomAltitudeDegrees: linked,
          verticalFieldOfViewDegrees: wide,
        };

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    viewed: pose
      ? {
          ...settings,
          bottomAltitudeDegrees: roundAngle(
            pose.altitudeDegrees - SKYFIELD_ALTITUDES[pose.projection].offset,
          ),
          longitudeDegrees: pose.longitudeDegrees,
          verticalFieldOfViewDegrees: roundAngle(
            DEFAULT_OPTIONS.verticalFieldOfViewDegrees / pose.zoom,
          ),
        }
      : free,
  };
}

// 🔏 Private Functions

/** The camera's pose rounded for display, the same object until a rounded value changes. */
function readDisplayedCameraPose(
  wrapLongitude: (degrees: number) => number,
): SkyfieldDrawnPose | undefined {
  const pose = SKYFIELD_DETAILS_STORE.cameraPose;
  const next = pose && {
    altitudeDegrees: Math.round(pose.altitudeDegrees),
    // Rounded before wrapping, which keeps one decimal and would round twice.
    longitudeDegrees: wrapLongitude(Math.round(pose.longitudeDegrees)),
    projection: pose.projection,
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
    subscribeSkyfieldCameraPose,
    wrapLongitude,
  }: Readonly<{
    subscribeSkyfieldCameraPose: UseSkyfieldStoreResult["subscribeSkyfieldCameraPose"];
    wrapLongitude: (degrees: number) => number;
  }>,
): () => void {
  let shown = readDisplayedCameraPose(wrapLongitude);
  let missed = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const redraw = (): void => {
    shown = readDisplayedCameraPose(wrapLongitude);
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
    } else if (readDisplayedCameraPose(wrapLongitude) !== shown) {
      redraw();
    }
  });

  return () => {
    unsubscribe();
    clearTimeout(timer);
  };
}
