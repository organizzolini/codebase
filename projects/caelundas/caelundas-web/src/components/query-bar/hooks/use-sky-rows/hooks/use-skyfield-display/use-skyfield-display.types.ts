import type { UseSkyRowsResult } from "../../use-sky-rows.types";
import type { UseDisplaySkyResult } from "../use-display-sky/use-display-sky.types";

// 🏷️ Types

/** Inputs for building the skyfield's Display rows. */
export interface UseSkyfieldDisplayParameters {
  /** Whether the sky is behind a layout, not the layout itself. */
  isBackdrop: boolean;
  sky: Readonly<UseDisplaySkyResult>;
}

/** The skyfield's Display rows. */
export type UseSkyfieldDisplayResult = UseSkyRowsResult;
