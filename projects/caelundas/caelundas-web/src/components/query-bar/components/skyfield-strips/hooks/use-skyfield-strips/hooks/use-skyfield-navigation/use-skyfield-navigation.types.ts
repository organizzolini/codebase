import type { SkyfieldPlaybackState } from "../../../../../../../calendar-frame/components/skyfield-backdrop/hooks/use-skyfield/skyfield.types";
import type { SkySearchChange } from "../../../../../../hooks/use-sky-rows/hooks/use-display-sky/hooks/use-skyfield-controls/skyfield-controls.types";
import type { useSkyfieldControls } from "../../../../../../hooks/use-sky-rows/hooks/use-display-sky/hooks/use-skyfield-controls/use-skyfield-controls";
import type { useSkyfieldSettings } from "../../../../../../hooks/use-sky-rows/hooks/use-display-sky/hooks/use-skyfield-settings/use-skyfield-settings";
import type { QueryStripModel } from "@codebase/presentation";

// 🏷️ Types

/** Inputs for the Playback, Altitude, Longitude, and Zoom stepper strips. */
export interface UseSkyfieldNavigationParameters {
  centerAltitude: number;
  change: (next: SkySearchChange) => void;
  controls: Pick<
    ReturnType<typeof useSkyfieldControls>,
    "toSkyParameterChange"
  >;
  playback: Readonly<SkyfieldPlaybackState>;
  settings: ReturnType<typeof useSkyfieldSettings>["settings"];
}

/** Ordered playback and camera stepper strip models. */
export interface UseSkyfieldNavigationResult {
  playbackStrip: QueryStripModel;
  strips: readonly QueryStripModel[];
}
