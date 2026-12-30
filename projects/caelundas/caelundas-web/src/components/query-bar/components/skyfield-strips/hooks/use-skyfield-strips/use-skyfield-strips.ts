import { SKYFIELD_ALTITUDES } from "../../../../../skyfield/components/skyfield-canvas/hooks/use-skyfield-view/skyfield-projection.constants";
import { useSkyfieldTarget } from "../../../../../skyfield/hooks/use-skyfield-target/use-skyfield-target";
import { useSkyfieldControls } from "../../../../hooks/use-sky-rows/hooks/use-display-sky/hooks/use-skyfield-controls/use-skyfield-controls";
import { useSkyfieldSettings } from "../../../../hooks/use-sky-rows/hooks/use-display-sky/hooks/use-skyfield-settings/use-skyfield-settings";

import { useSkyfieldFocusMenu } from "./hooks/use-skyfield-focus-menu/use-skyfield-focus-menu";
import { useSkyfieldFocus } from "./hooks/use-skyfield-focus/use-skyfield-focus";
import { useSkyfieldNavigation } from "./hooks/use-skyfield-navigation/use-skyfield-navigation";
import { useSkyfieldStripSources } from "./hooks/use-skyfield-strip-sources/use-skyfield-strip-sources";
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
  const targeting = useSkyfieldTarget();
  const { almanac, loaded, playback } = useSkyfieldStripSources();
  const { details, items } = useSkyfieldFocusMenu({
    almanac,
    lines: settings.lines,
    loaded,
    target: targeting.target,
  });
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
  const {
    formatZoom,
    playbackStrip,
    strips: camera,
    timestamp,
  } = useSkyfieldNavigation({
    centerAltitude:
      viewed.bottomAltitudeDegrees +
      SKYFIELD_ALTITUDES[viewed.projection].offset,
    change,
    controls,
    playback,
    settings: viewed,
  });

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    camera,
    focus,
    formatZoom,
    playback,
    playbackStrip,
    strips: [...camera, focus, playbackStrip],
    timestamp,
    viewed,
  };
}
