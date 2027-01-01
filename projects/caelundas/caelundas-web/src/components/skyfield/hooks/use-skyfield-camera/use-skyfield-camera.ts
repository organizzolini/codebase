import { useRouterState } from "@tanstack/react-router";

import { useSkyfieldGeometry } from "../use-skyfield-overrides/hooks/use-skyfield-geometry/use-skyfield-geometry";
import { useSkyfieldOverrides } from "../use-skyfield-overrides/use-skyfield-overrides";
import {
  MINIMUM_ZOOMS,
  SKYFIELD_ALTITUDES,
} from "../use-skyfield/projection-tables.constants";
import { DEFAULT_OPTIONS } from "../use-skyfield/skyfield.constants";

import { useSkyfieldCameraFollow } from "./hooks/use-skyfield-camera-follow/use-skyfield-camera-follow";
import { useSkyfieldCameraRedraw } from "./hooks/use-skyfield-camera-redraw/use-skyfield-camera-redraw";
import { useSkyfieldIncoming } from "./hooks/use-skyfield-incoming/use-skyfield-incoming";
import { useSkyfieldMotionLoop } from "./hooks/use-skyfield-motion/hooks/use-skyfield-motion-loop/use-skyfield-motion-loop";
import { useSkyfieldMotion } from "./hooks/use-skyfield-motion/use-skyfield-motion";
import { MAXIMUM_ZOOM } from "./use-skyfield-camera.constants";

import type { CalendarSymbols } from "../../../calendar-page/components/index-calendar/components/event-glyphs/calendar-symbols.types";
import type { UseSkyfieldGeometryResult } from "../use-skyfield-overrides/hooks/use-skyfield-geometry/use-skyfield-geometry.types";
import type { SkyfieldProjectionName } from "../use-skyfield/skyfield.types";
import type {
  SkyfieldLinkCamera,
  UseSkyfieldCameraProperties,
  UseSkyfieldCameraResult,
} from "./use-skyfield-camera.types";

// 🧩 Hook

/**
 * Animates the camera, bodies and sidereal turn, publishing each frame the canvas draws.
 */
export function useSkyfieldCamera(
  properties: Readonly<UseSkyfieldCameraProperties>,
): UseSkyfieldCameraResult {
  const { options, sky } = properties;

  // 🪝 Hooks
  const { readSkyfieldOverrides } = useSkyfieldOverrides();
  const { clampNumber } = useSkyfieldGeometry();
  const target = useRouterState({
    select: (state: {
      location: { search: Readonly<Record<string, unknown>> };
    }): SkyfieldLinkCamera =>
      readTargetCamera(state.location.search, {
        clampNumber,
        readSkyfieldOverrides,
      }),
    structuralSharing: true,
  });
  const symbols = useRouterState({ select: selectCalendarSymbols });
  // Both called here, as a call from any hook below would pass the call depth limit.
  const { receiveMap, receiveSky } = useSkyfieldIncoming();
  const { createPlaybackListener, renderMotionFrame, startMotionLoop } =
    useSkyfieldMotionLoop();
  const { motionReference } = useSkyfieldMotion({ startMotionLoop, target });
  useSkyfieldCameraRedraw({
    motionReference,
    options,
    receiveMap,
    receiveSky,
    renderMotionFrame,
    sky,
    startMotionLoop,
    symbols,
    target,
  });
  useSkyfieldCameraFollow({
    createPlaybackListener,
    motionReference,
    renderMotionFrame,
    startMotionLoop,
    target,
  });

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {};
}

// 🔏 Private Functions

/** Reads the target Skyfield camera pose from router search parameters. */
function readTargetCamera(
  search: Readonly<Record<string, unknown>>,
  {
    clampNumber,
    readSkyfieldOverrides,
  }: Readonly<{
    clampNumber: UseSkyfieldGeometryResult["clampNumber"];
    readSkyfieldOverrides: (parameters: Readonly<Record<string, unknown>>) => {
      bottomAltitudeDegrees: number;
      longitudeDegrees: number;
      projection: SkyfieldProjectionName;
      verticalFieldOfViewDegrees: number;
    };
  }>,
): SkyfieldLinkCamera {
  const overrides = readSkyfieldOverrides(search);
  const { maximum, minimum, offset } = SKYFIELD_ALTITUDES[overrides.projection];
  const focus = search["skyfield.focus"];
  const zoom = clampNumber(
    DEFAULT_OPTIONS.verticalFieldOfViewDegrees /
      overrides.verticalFieldOfViewDegrees,
    MINIMUM_ZOOMS[overrides.projection],
    MAXIMUM_ZOOM,
  );

  return {
    active: search["layout"] === "skyfield",
    altitudeDegrees: clampNumber(
      overrides.bottomAltitudeDegrees + offset,
      minimum,
      maximum,
    ),
    focus: typeof focus === "string" ? focus : undefined,
    focusZoom: typeof search["skyfield.vFov"] === "number" ? zoom : undefined,
    longitudeDegrees: overrides.longitudeDegrees,
    zoom,
  };
}

/** Reads the active calendar symbol mode (`"glyphs"` or `"emojis"`) from router state. */
function selectCalendarSymbols(state: {
  location: { search: Readonly<Record<string, unknown>> };
}): CalendarSymbols {
  // Read raw, as the sky stays drawn behind a link that cannot be read.
  return toSymbols(state.location.search["display"]);
}

/** The symbols a link's `display` names. */
function toSymbols(display: unknown): CalendarSymbols {
  return [display].flat().includes("emojis") ? "emojis" : "glyphs";
}
