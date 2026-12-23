import type { LayoutName } from "../../components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
import type {
  SkyColorControl,
  SkySliderControl,
} from "./hooks/use-display-sky/hooks/use-skyfield-controls/skyfield-controls.types";
import type { QueryMenuNode } from "@codebase/presentation";

// 🏷️ Types

/** A branch of settings, its options in order. */
export interface SkyBranch {
  label: string;
  options: readonly SkyOption[];
  value: string;
}

/**
 * One option of a branch, by the control that sets it.
 */
export type SkyOption =
  | { control: SkyColorControl; kind: "color" }
  | { control: SkySliderControl; kind: "slider" }
  | { kind: "checkbox"; label: string; value: string };

/** The layout shown. */
export interface UseSkyRowsProperties {
  layout: LayoutName;
}

/** The sky's rows of the Display strip. */
export interface UseSkyRowsResult {
  /**
   * The rows added after the catalog's.
   */
  items: readonly QueryMenuNode[];
  /**
   * Writes the rows a menu change toggled to the link.
   */
  onPick: (slugs: readonly string[]) => void;
  /**
   * The rows ticked.
   */
  picked: readonly string[];
}
