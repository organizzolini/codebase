import type { QueryStripModel } from "../../../components/controls/query-strip/query-strip.types";
import type { LayoutName } from "../../layout/use-layout-parameters/layout-names.types";
import type {
  SkyColorControl,
  SkySliderControl,
} from "../../skyfield/use-skyfield/hooks/use-skyfield-controls/skyfield-controls.types";

// 🏷️ Types

/** A branch of the Display menu, its options in order. */
export interface DisplayBranch {
  label: string;
  options: readonly DisplayOption[];
  value: string;
}

/**
 * One option of a branch, by the control that sets it.
 */
export type DisplayOption =
  | { control: SkyColorControl; kind: "color" }
  | { control: SkySliderControl; kind: "slider" }
  | { kind: "checkbox"; label: string; value: string };

/** The layout shown. */
export interface UseDisplayStripProperties {
  layout: LayoutName;
}

/** The Display strip's model. */
export type UseDisplayStripResult = QueryStripModel;
