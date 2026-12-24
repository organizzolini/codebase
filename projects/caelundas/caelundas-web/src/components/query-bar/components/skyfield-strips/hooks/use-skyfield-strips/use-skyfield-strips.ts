import { useMemo, useSyncExternalStore } from "react";

import {
  getEmptySkyfieldPlayback,
  getSkyfieldPlayback,
  subscribeSkyfieldPlayback,
} from "../../../../../skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/skyfield-playback.utilities";
import {
  getEmptySkyfieldDetails,
  getSkyfieldAlmanac,
  getSkyfieldDetails,
  subscribeSkyfieldAlmanac,
  subscribeSkyfieldDetails,
} from "../../../../../skyfield/hooks/use-skyfield-overrides/skyfield-store.utilities";
import { useSkyfieldTarget } from "../../../../../skyfield/hooks/use-skyfield-target/use-skyfield-target";
import {
  CENTER_ALTITUDE_OFFSET_DEGREES,
  EMPTY_SKYFIELD_ALMANAC,
} from "../../../../../skyfield/hooks/use-skyfield/skyfield.constants";
import { useSkyfieldControls } from "../../../../hooks/use-display-strip/hooks/use-display-sky/hooks/use-skyfield-controls/use-skyfield-controls";
import { useSkyfieldSettings } from "../../../../hooks/use-display-strip/hooks/use-display-sky/hooks/use-skyfield-settings/use-skyfield-settings";

import {
  buildSkyfieldFocusMenu,
  markHiddenSkyfieldRows,
} from "./hooks/use-skyfield-focus/skyfield-focus-menu.utilities";
import { useSkyfieldFocus } from "./hooks/use-skyfield-focus/use-skyfield-focus";
import { useSkyfieldNavigation } from "./hooks/use-skyfield-navigation/use-skyfield-navigation";
import { useSkyfieldViewedSettings } from "./hooks/use-skyfield-viewed-settings/use-skyfield-viewed-settings";

import type { UseSkyfieldStripsResult } from "./use-skyfield-strips.types";

// 🧩 Hook

/**
 * Composes the Altitude, Longitude, Zoom, Focus, and Play strips for the Skyfield toolbar.
 */
export function useSkyfieldStrips(): UseSkyfieldStripsResult {
  // 🪝 Hooks
  const { change, settings } = useSkyfieldSettings();
  const controls = useSkyfieldControls();
  const loaded = useSyncExternalStore(
    subscribeSkyfieldDetails,
    getSkyfieldDetails,
    getEmptySkyfieldDetails,
  );
  const playback = useSyncExternalStore(
    subscribeSkyfieldPlayback,
    getSkyfieldPlayback,
    getEmptySkyfieldPlayback,
  );
  const targeting = useSkyfieldTarget();
  const almanac = useSyncExternalStore(
    subscribeSkyfieldAlmanac,
    getSkyfieldAlmanac,
    () => EMPTY_SKYFIELD_ALMANAC,
  );
  // Memoized, as hundreds of rows need no rebuild while the camera moves.
  const { details, items } = useMemo(() => {
    // No figure is drawn while the lines are off.
    const drawn = settings.lines
      ? loaded
      : { ...loaded, drawnConstellations: new Set<string>() };
    const context = { almanac, details: drawn, target: targeting.target };

    return {
      details: drawn,
      items: markHiddenSkyfieldRows(buildSkyfieldFocusMenu(context), context),
    };
  }, [almanac, loaded, settings.lines, targeting.target]);
  const { focus } = useSkyfieldFocus({
    ...targeting,
    almanac,
    details,
    items,
  });
  const { viewed } = useSkyfieldViewedSettings(
    settings,
    targeting.target !== undefined,
  );

  // 🏗 Setup
  const { playbackStrip, strips: navigation } = useSkyfieldNavigation({
    centerAltitude:
      viewed.bottomAltitudeDegrees + CENTER_ALTITUDE_OFFSET_DEGREES,
    change,
    controls,
    playback,
    settings: viewed,
  });

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    strips: [...navigation, focus, playbackStrip],
  };
}
