import { useRouterState } from "@tanstack/react-router";

import { parseLayoutName } from "../../../../../query-bar/hooks/use-layout-parameters/layout-names.utilities";
import { useSkyfieldGeometry } from "../../../use-skyfield-overrides/hooks/use-skyfield-geometry/use-skyfield-geometry";
import { useSkyfieldOverrides } from "../../../use-skyfield-overrides/use-skyfield-overrides";
import { DEFAULT_OPTIONS } from "../../../use-skyfield/skyfield.constants";
import {
  DEFAULT_CENTER_ALTITUDE_OFFSET,
  MAXIMUM_ZOOM,
  MINIMUM_ZOOM,
} from "../../use-skyfield-camera.constants";

import type { CalendarSymbols } from "../../../../../calendar-page/components/index-calendar/components/event-glyphs/calendar-symbols.types";
import type { UseSkyfieldGeometryResult } from "../../../use-skyfield-overrides/hooks/use-skyfield-geometry/use-skyfield-geometry.types";
import type { SkyfieldLinkCamera } from "../../use-skyfield-camera.types";
import type { UseSkyfieldCameraTargetResult } from "./use-skyfield-camera-target.types";

// 🧩 Hook

/**
 * Reads from the link where the camera goes and how symbols are drawn.
 */
export function useSkyfieldCameraTarget(): UseSkyfieldCameraTargetResult {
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

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { symbols, target };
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
      verticalFieldOfViewDegrees: number;
    };
  }>,
): SkyfieldLinkCamera {
  const overrides = readSkyfieldOverrides(search);
  const focus = search["skyfield.focus"];
  const zoom = clampNumber(
    DEFAULT_OPTIONS.verticalFieldOfViewDegrees /
      overrides.verticalFieldOfViewDegrees,
    MINIMUM_ZOOM,
    MAXIMUM_ZOOM,
  );

  return {
    active: parseLayoutName(search["layout"]) === "skyfield",
    altitudeDegrees:
      overrides.bottomAltitudeDegrees + DEFAULT_CENTER_ALTITUDE_OFFSET,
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
