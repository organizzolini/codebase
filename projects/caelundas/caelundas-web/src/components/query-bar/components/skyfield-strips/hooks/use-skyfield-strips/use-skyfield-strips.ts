import { useSyncExternalStore } from "react";

import {
  getEmptySkyfieldPlayback,
  getSkyfieldPlayback,
  subscribeSkyfieldPlayback,
} from "../../../../../calendar-frame/components/skyfield-backdrop/hooks/use-skyfield/hooks/use-skyfield-playback/skyfield-playback.utilities";
import {
  getEmptySkyfieldDetails,
  getSkyfieldDetails,
  subscribeSkyfieldDetails,
} from "../../../../../calendar-frame/components/skyfield-backdrop/hooks/use-skyfield/skyfield-details.utilities";
import { useSkyfieldControls } from "../../../../hooks/use-display-strip/hooks/use-display-sky/hooks/use-skyfield-controls/use-skyfield-controls";
import { useSkyfieldSettings } from "../../../../hooks/use-display-strip/hooks/use-display-sky/hooks/use-skyfield-settings/use-skyfield-settings";
import { useDisplaySky } from "../../../../hooks/use-display-strip/hooks/use-display-sky/use-display-sky";

import { useSkyfieldFocus } from "./hooks/use-skyfield-focus/use-skyfield-focus";
import { useSkyfieldNavigation } from "./hooks/use-skyfield-navigation/use-skyfield-navigation";
import { CENTER_ALTITUDE_OFFSET_DEGREES } from "./use-skyfield-strips.constants";

import type { UseSkyfieldStripsResult } from "./use-skyfield-strips.types";

// 🧩 Hook

/**
 * Composes the Altitude, Longitude, Zoom, Focus, and Play strips for the Skyfield toolbar.
 */
export function useSkyfieldStrips(): UseSkyfieldStripsResult {
  // 🪝 Hooks
  const sky = useDisplaySky();
  const { change, settings } = useSkyfieldSettings();
  const controls = useSkyfieldControls();
  const details = useSyncExternalStore(
    subscribeSkyfieldDetails,
    getSkyfieldDetails,
    getEmptySkyfieldDetails,
  );
  const playback = useSyncExternalStore(
    subscribeSkyfieldPlayback,
    getSkyfieldPlayback,
    getEmptySkyfieldPlayback,
  );
  const { focus } = useSkyfieldFocus({ change, controls, details });
  const { playbackStrip, strips: navigation } = useSkyfieldNavigation({
    centerAltitude:
      settings.bottomAltitudeDegrees + CENTER_ALTITUDE_OFFSET_DEGREES,
    change,
    controls,
    inputs: sky.inputs,
    playback,
    settings,
  });

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    strips: [...navigation, focus, playbackStrip],
  };
}
