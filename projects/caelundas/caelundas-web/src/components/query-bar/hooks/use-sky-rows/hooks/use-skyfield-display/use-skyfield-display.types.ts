import type { UseSkyRowsResult } from "../../use-sky-rows.types";
import type { UseDisplaySkyResult } from "../use-display-sky/use-display-sky.types";

// 🏷️ Types

/** Inputs for building the skyfield's own Display rows. */
export interface UseSkyfieldDisplayParameters {
  enabled?: boolean | undefined;
  sky: Readonly<UseDisplaySkyResult>;
}

/** The skyfield's own Display rows. */
export type UseSkyfieldDisplayResult = UseSkyRowsResult;
