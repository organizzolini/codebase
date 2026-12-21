import type { UseDisplayStripResult } from "../../use-display-strip.types";
import type { UseDisplaySkyResult } from "../use-display-sky/use-display-sky.types";

// 🏷️ Types

/** Inputs for building the Skyfield Display menu. */
export interface UseSkyfieldDisplayParameters {
  enabled?: boolean | undefined;
  sky: Readonly<UseDisplaySkyResult>;
}

/** Standalone Display strip model for the Skyfield layout. */
export interface UseSkyfieldDisplayResult {
  display: UseDisplayStripResult;
}
