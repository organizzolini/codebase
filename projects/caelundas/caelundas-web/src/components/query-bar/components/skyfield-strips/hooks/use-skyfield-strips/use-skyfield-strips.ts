import { useSyncExternalStore } from "react";

import {
  getEmptySkyfieldDetails,
  getSkyfieldDetails,
  subscribeSkyfieldDetails,
} from "../../../../../skyfield-backdrop/hooks/use-skyfield/skyfield-details.utilities";
import { useSkyfieldControls } from "../../../../hooks/use-display-strip/hooks/use-display-sky/hooks/use-skyfield-controls/use-skyfield-controls";
import { useSkyfieldSettings } from "../../../../hooks/use-display-strip/hooks/use-display-sky/hooks/use-skyfield-settings/use-skyfield-settings";
import { useDisplaySky } from "../../../../hooks/use-display-strip/hooks/use-display-sky/use-display-sky";

import { useSkyfieldLines } from "./hooks/use-skyfield-lines/use-skyfield-lines";
import { useSkyfieldNavigation } from "./hooks/use-skyfield-navigation/use-skyfield-navigation";
import { useSkyfieldPoints } from "./hooks/use-skyfield-points/use-skyfield-points";
import { CENTER_ALTITUDE_OFFSET_DEGREES } from "./use-skyfield-strips.constants";

import type { UseSkyfieldStripsResult } from "./use-skyfield-strips.types";

// 🧩 Hook

/**
 * Composes the Points, Lines, Altitude, Longitude, and Zoom strips for the Skyfield toolbar.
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
  const { points } = useSkyfieldPoints({
    bodies: settings.bodies ?? ["all"],
    change,
    details,
    stars: settings.stars,
  });
  const { lines } = useSkyfieldLines({
    aspects: settings.aspects ?? ["major"],
    change,
    constellations: settings.constellations,
    ecliptic: settings.ecliptic,
    onSkyPick: sky.onPick,
    signPie: settings.signPie,
    signs: settings.signs ?? ["all"],
    skyNodes: sky.item.children,
    skyValue: sky.value,
  });
  const { strips: navigation } = useSkyfieldNavigation({
    centerAltitude:
      settings.bottomAltitudeDegrees + CENTER_ALTITUDE_OFFSET_DEGREES,
    change,
    controls,
    inputs: sky.inputs,
    settings,
  });

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    strips: [points, lines, ...navigation],
  };
}
