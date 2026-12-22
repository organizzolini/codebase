import type { useSkyfieldSettings } from "../../../../../../hooks/use-display-strip/hooks/use-display-sky/hooks/use-skyfield-settings/use-skyfield-settings";

// 🏷️ Types

/** The link's skyfield settings. */
export type SkyfieldSettings = ReturnType<
  typeof useSkyfieldSettings
>["settings"];

/** The settings the camera strips show. */
export interface UseSkyfieldViewedSettingsResult {
  /** The link's skyfield settings, camera keys as shown. */
  viewed: SkyfieldSettings;
}
