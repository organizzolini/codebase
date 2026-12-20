import { useSyncExternalStore } from "react";

import {
  getEmptySkyfieldPlayback,
  getSkyfieldPlayback,
  subscribeSkyfieldPlayback,
} from "../../../../../calendar-frame/components/skyfield-backdrop/components/layout-skyfield/hooks/use-skyfield-explorer/skyfield-playback.utilities";
import {
  getEmptySkyfieldDetails,
  getSkyfieldDetails,
  subscribeSkyfieldDetails,
} from "../../../../../calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-overrides/skyfield-store.utilities";
import { CENTER_ALTITUDE_OFFSET_DEGREES } from "../../../../../calendar-frame/components/skyfield-backdrop/hooks/use-skyfield/skyfield.constants";
import { useSkyfieldControls } from "../../../../hooks/use-display-strip/hooks/use-display-sky/hooks/use-skyfield-controls/use-skyfield-controls";
import { useSkyfieldSettings } from "../../../../hooks/use-display-strip/hooks/use-display-sky/hooks/use-skyfield-settings/use-skyfield-settings";

import { useSkyfieldFocus } from "./hooks/use-skyfield-focus/use-skyfield-focus";
import { useSkyfieldNavigation } from "./hooks/use-skyfield-navigation/use-skyfield-navigation";

import type { UseSkyfieldStripsResult } from "./use-skyfield-strips.types";

// 🧩 Hook

/**
 * Composes the Altitude, Longitude, Zoom, Focus, and Play strips for the Skyfield toolbar.
 */
export function useSkyfieldStrips(): UseSkyfieldStripsResult {
  // 🪝 Hooks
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
