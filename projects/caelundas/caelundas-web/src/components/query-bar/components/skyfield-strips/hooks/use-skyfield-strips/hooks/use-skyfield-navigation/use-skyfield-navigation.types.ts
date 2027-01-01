import type { UseSkyfieldPlaybackResult } from "../../../../../../../skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback.types";
import type { UseSkyfieldGeometryResult } from "../../../../../../../skyfield/hooks/use-skyfield-overrides/hooks/use-skyfield-geometry/use-skyfield-geometry.types";
import type { SkyfieldPlaybackState } from "../../../../../../../skyfield/hooks/use-skyfield/skyfield.types";
import type { SkySearchChange } from "../../../../../../hooks/use-settings-rows/hooks/use-display-sky/hooks/use-skyfield-controls/skyfield-controls.types";
import type { useSkyfieldControls } from "../../../../../../hooks/use-settings-rows/hooks/use-display-sky/hooks/use-skyfield-controls/use-skyfield-controls";
import type { useSkyfieldSettings } from "../../../../../../hooks/use-settings-rows/hooks/use-display-sky/hooks/use-skyfield-settings/use-skyfield-settings";
import type { UseStepperStripResult } from "./hooks/use-stepper-strip/use-stepper-strip.types";
import type { QueryStripModel } from "@codebase/presentation";

// 🏷️ Types

/** What the Play strip is built with, and the controls it presses. */
export type PlaybackControls = Pick<
  UseSkyfieldPlaybackResult,
  | "resetSkyfieldPlayback"
  | "setSkyfieldPlaybackSpeed"
  | "toggleSkyfieldPlayback"
  | "toggleSkyfieldPlaybackLoop"
> &
  UseStepperStripResult;

/** What a camera strip is built from. */
export type StripContext = Pick<
  UseSkyfieldGeometryResult,
  "clampNumber" | "roundAngle" | "wrapLongitude"
> &
  UseSkyfieldNavigationParameters &
  UseStepperStripResult;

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
  /** A field of view as its zoom, such as 1×. */
  formatZoom: (verticalFieldOfViewDegrees: number) => string;
  playbackStrip: QueryStripModel;
  strips: readonly QueryStripModel[];
  /** The day and time playback is at. */
  timestamp: string;
}
