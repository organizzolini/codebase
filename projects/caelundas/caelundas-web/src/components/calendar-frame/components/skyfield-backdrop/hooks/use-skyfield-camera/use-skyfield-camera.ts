import { useRouterState } from "@tanstack/react-router";
import {
  useEffect,
  useLayoutEffect,
  useRef as useReference,
  useSyncExternalStore,
} from "react";

import { DEFAULT_CALENDAR_SYMBOLS } from "../../../../../calendar-page/components/index-calendar/components/event-glyphs/calendar-symbols.constants";
import { parseCalendarSymbols } from "../../../../../calendar-page/components/index-calendar/components/event-glyphs/calendar-symbols.utilities";
import { parseLayoutName } from "../../../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.utilities";
import { applySkyfieldAlmanacSvg } from "../../components/layout-skyfield/components/skyfield-hover-card/skyfield-almanac-svg.utilities";
import { subscribeSkyfieldPlaybackFrame } from "../../components/layout-skyfield/hooks/use-skyfield-explorer/skyfield-playback.utilities";
import { clampNumber } from "../use-skyfield-overrides/skyfield-geometry.utilities";
import {
  getEmptySkyfieldDetails,
  getSkyfieldAlmanac,
  getSkyfieldDetails,
  subscribeLiveSkyfieldCamera,
  subscribeSkyfieldAlmanac,
  subscribeSkyfieldDetails,
} from "../use-skyfield-overrides/skyfield-store.utilities";
import { useSkyfieldOverrides } from "../use-skyfield-overrides/use-skyfield-overrides";
import {
  DEFAULT_OPTIONS,
  EMPTY_SKYFIELD_ALMANAC,
} from "../use-skyfield/skyfield.constants";

import {
  computeUprightSuffix,
  findSkyfieldGroups,
  sampleAndApplyPlaybackFrame,
} from "./hooks/use-skyfield-motion/skyfield-camera.utilities";
import {
  prefersReducedMotion,
  renderMotionFrame,
  startMotionLoop,
  syncIncomingSky,
} from "./hooks/use-skyfield-motion/skyfield-motion.utilities";
import { useSkyfieldMotion } from "./hooks/use-skyfield-motion/use-skyfield-motion";
import { applySkyfieldSymbolMode } from "./skyfield-symbols.utilities";
import {
  DEFAULT_CENTER_ALTITUDE_OFFSET,
  MAXIMUM_ZOOM,
  MINIMUM_ZOOM,
} from "./use-skyfield-camera.constants";

import type { CalendarSymbols } from "../../../../../calendar-page/components/index-calendar/components/event-glyphs/calendar-symbols.types";
import type {
  SkyfieldCameraState,
  UseSkyfieldCameraProperties,
  UseSkyfieldCameraResult,
} from "./use-skyfield-camera.types";

// 🧩 Hook

/**
 * Smoothly animates the full-dome SVG camera, celestial bodies, aspect lines, and sidereal rotation.
 */
export function useSkyfieldCamera(
  properties: Readonly<UseSkyfieldCameraProperties>,
): UseSkyfieldCameraResult {
  const { sky } = properties;

  // 🪝 Hooks
  const { readSkyfieldOverrides } = useSkyfieldOverrides();
  const target = useRouterState({
    select: (state: {
      location: { search: Readonly<Record<string, unknown>> };
    }): SkyfieldCameraState =>
      readTargetCamera(state.location.search, readSkyfieldOverrides),
    structuralSharing: true,
  });
  const symbols = useRouterState({ select: selectCalendarSymbols });
  const almanac = useSyncExternalStore(
    subscribeSkyfieldAlmanac,
    getSkyfieldAlmanac,
    getSkyfieldAlmanac,
  );
  const details = useSyncExternalStore(
    subscribeSkyfieldDetails,
    getSkyfieldDetails,
    getEmptySkyfieldDetails,
  );
  const contentReference = useReference<HTMLDivElement | null>(null);
  const { motionReference } = useSkyfieldMotion({ target });

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle
  // Re-apply pose on new SVGs, sync glyph/emoji mode on mode changes, and reconcile almanac layers in place.
  const useSyncEffect =
    typeof document === "undefined" ? useEffect : useLayoutEffect;

  useSyncEffect(() => {
    if (
      syncIncomingSky(contentReference.current, motionReference.current, target)
    ) {
      startMotionLoop(contentReference, motionReference.current);
    }
  }, [sky, target.active]);

  useSyncEffect(() => {
    const groups = target.active
      ? findSkyfieldGroups(contentReference.current)
      : undefined;

    if (groups !== undefined) {
      applySkyfieldSymbolMode(groups.svg, groups.spinGroup, symbols);
    }
  }, [sky, symbols, target.active]);

  useSyncEffect(() => {
    const groups = target.active
      ? findSkyfieldGroups(contentReference.current)
      : undefined;

    if (groups !== undefined && almanac !== EMPTY_SKYFIELD_ALMANAC) {
      applySkyfieldAlmanacSvg(groups.spinGroup, {
        almanac,
        bodies: motionReference.current.currentBodies,
        bodyDetails: details.bodies,
        symbols,
        transformSuffix: computeUprightSuffix(
          groups.spinGroup,
          motionReference.current,
        ),
      });
    }
  }, [almanac, details.bodies, sky, symbols, target.active]);

  // Apply instant live camera previews and playback frames without waiting for URL commits.
  useEffect(() => {
    const motion = motionReference.current;
    const offCamera = target.active
      ? subscribeLiveSkyfieldCamera((pose) => {
          motion.camera = { ...pose, active: true };
          renderMotionFrame(contentReference.current, motion);
        })
      : undefined;
    const offPlayback = target.active
      ? subscribeSkyfieldPlaybackFrame(() => {
          if (sampleAndApplyPlaybackFrame(contentReference.current, motion)) {
            renderMotionFrame(contentReference.current, motion);
          }
        })
      : undefined;

    return () => {
      offCamera?.();
      offPlayback?.();
    };
  }, [target.active]);

  // Smoothly ease current camera toward target whenever altitude, longitude, or zoom changes.
  useEffect(() => {
    const motion = motionReference.current;

    motion.targetCamera = target;

    if (target.active) {
      if (prefersReducedMotion()) {
        motion.camera = target;
        renderMotionFrame(contentReference.current, motion);
      } else {
        startMotionLoop(contentReference, motion);
      }
    }

    return () => {
      cancelAnimationFrame(motion.frameId);
      motion.frameId = 0;
    };
  }, [
    target.active,
    target.altitudeDegrees,
    target.longitudeDegrees,
    target.zoom,
  ]);

  // 🎁 Result
  return { contentRef: contentReference };
}

// 🔏 Private Functions

/** Reads the target Skyfield camera pose from router search parameters. */
function readTargetCamera(
  search: Readonly<Record<string, unknown>>,
  readOverrides: (parameters: Readonly<Record<string, unknown>>) => {
    bottomAltitudeDegrees: number;
    longitudeDegrees: number;
    verticalFieldOfViewDegrees: number;
  },
): SkyfieldCameraState {
  const overrides = readOverrides(search);

  return {
    active: parseLayoutName(search["layout"]) === "skyfield",
    altitudeDegrees:
      overrides.bottomAltitudeDegrees + DEFAULT_CENTER_ALTITUDE_OFFSET,
    longitudeDegrees: overrides.longitudeDegrees,
    zoom: clampNumber(
      DEFAULT_OPTIONS.verticalFieldOfViewDegrees /
        overrides.verticalFieldOfViewDegrees,
      MINIMUM_ZOOM,
      MAXIMUM_ZOOM,
    ),
  };
}

/** Reads the active calendar symbol mode (`"glyphs"` or `"emojis"`) from router state. */
function selectCalendarSymbols(state: {
  location: { search: Readonly<Record<string, unknown>> };
}): CalendarSymbols {
  return (
    parseCalendarSymbols(state.location.search["layout.symbols"]) ??
    DEFAULT_CALENDAR_SYMBOLS
  );
}
