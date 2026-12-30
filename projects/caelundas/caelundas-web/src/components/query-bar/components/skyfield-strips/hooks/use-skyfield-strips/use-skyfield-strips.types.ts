import type { SkyfieldPlaybackState } from "../../../../../skyfield/hooks/use-skyfield/skyfield.types";
import type { UseSkyfieldNavigationResult } from "./hooks/use-skyfield-navigation/use-skyfield-navigation.types";
import type { SkyfieldSettings } from "./hooks/use-skyfield-viewed-settings/use-skyfield-viewed-settings.types";
import type { QueryStripModel } from "@codebase/presentation";

// 🏷️ Types

/** Ordered strip models for the Skyfield toolbar. */
export interface UseSkyfieldStripsResult extends Pick<
  UseSkyfieldNavigationResult,
  "formatZoom" | "playbackStrip" | "timestamp"
> {
  /** The Altitude, Longitude, and Zoom strips. */
  camera: readonly QueryStripModel[];
  focus: QueryStripModel;
  playback: Readonly<SkyfieldPlaybackState>;
  /** Altitude, Longitude, Zoom, Focus, and Play strips. */
  strips: readonly QueryStripModel[];
  /** What the camera strips show. */
  viewed: SkyfieldSettings;
}
