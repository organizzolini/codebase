import type { SkyfieldDetailsSnapshot } from "../../../../../../../skyfield-backdrop/hooks/use-skyfield/skyfield.types";
import type { SkySearchChange } from "../../../../../../hooks/use-display-strip/hooks/use-display-sky/hooks/use-skyfield-controls/skyfield-controls.types";
import type { QueryStripModel } from "../../../../../query-strip/query-strip.types";

// 🏷️ Types

/** Inputs needed to construct the Points strip (bodies and stars). */
export interface UseSkyfieldPointsParameters {
  bodies: readonly string[];
  change: (next: SkySearchChange) => void;
  details: Readonly<SkyfieldDetailsSnapshot>;
  stars: boolean;
}

/** The combined Points query strip model. */
export interface UseSkyfieldPointsResult {
  points: QueryStripModel;
}
