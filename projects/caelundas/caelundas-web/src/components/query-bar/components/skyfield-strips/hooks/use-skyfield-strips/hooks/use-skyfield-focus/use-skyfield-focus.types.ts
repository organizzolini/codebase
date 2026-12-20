import type { SkyfieldDetailsSnapshot } from "../../../../../../../calendar-frame/components/skyfield-backdrop/hooks/use-skyfield/skyfield.types";
import type { SkySearchChange } from "../../../../../../hooks/use-display-strip/hooks/use-display-sky/hooks/use-skyfield-controls/skyfield-controls.types";
import type { useSkyfieldControls } from "../../../../../../hooks/use-display-strip/hooks/use-display-sky/hooks/use-skyfield-controls/use-skyfield-controls";
import type { QueryStripModel } from "../../../../../query-strip/query-strip.types";

// 🏷️ Types

/** Bright named star focus target with J2000 equatorial coordinates. */
export interface SkyfieldNotableStar {
  constellation: string;
  declinationDegrees: number;
  magnitude: number;
  name: string;
  rightAscensionHours: number;
  slug: string;
}

/** Inputs for the Focus strip. */
export interface UseSkyfieldFocusParameters {
  change: (next: SkySearchChange) => void;
  controls: Pick<
    ReturnType<typeof useSkyfieldControls>,
    "toSkyParameterChange"
  >;
  details: Readonly<SkyfieldDetailsSnapshot>;
}

/** The standalone Focus query strip model. */
export interface UseSkyfieldFocusResult {
  focus: QueryStripModel;
}
