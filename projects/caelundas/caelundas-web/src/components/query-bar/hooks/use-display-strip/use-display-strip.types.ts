import type { LayoutName } from "../../components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
import type { QueryStripModel } from "../../components/query-strip/query-strip.types";
import type {
  SkyColorControl,
  SkySliderControl,
} from "./hooks/use-display-sky/hooks/use-skyfield-controls/skyfield-controls.types";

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
