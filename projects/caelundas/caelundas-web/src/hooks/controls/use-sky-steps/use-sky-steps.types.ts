import type {
  SkyColorControl,
  SkySliderControl,
} from "../../calendar/use-night-sky/hooks/use-night-sky-controls/night-sky-controls.types";
import type { CascaderNode } from "@codebase/presentation";

// 🏷️ Types

/**
 * The values the Sky's settings offer to pick.
 */
export interface UseSkyStepsResult {
  /**
   * A numeric setting as a branch of the values it offers.
   */
  createSliderItem: (control: SkySliderControl) => CascaderNode;
  /**
   * The values a numeric setting offers: evenly spaced from its least to its most, to its step.
   */
  createStepItems: (control: SkySliderControl) => CascaderNode[];
  /**
   * The colors a color setting offers, each with its swatch.
   */
  createSwatchItems: (control: SkyColorControl) => CascaderNode[];
  /**
   * The step a setting is nearest, which is the one the list ticks.
   */
  findNearestStep: (control: SkySliderControl, value: number) => number;
  // TODO: Declare what the hook returns.
}
