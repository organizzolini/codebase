import { createElement, useMemo } from "react";

import {
  COLOR_SWATCHES,
  STEP_COUNT,
} from "../../../components/calendar-controls/calendar-display-menu/calendar-display-menu.constants";

import type {
  SkyColorControl,
  SkySliderControl,
} from "../../calendar/use-night-sky/hooks/use-night-sky-controls/night-sky-controls.types";
import type { UseSkyStepsResult } from "./use-sky-steps.types";
import type { CascaderNode } from "@codebase/presentation";

// 🧩 Hook

/**
 * The values the Sky's settings offer to pick: a step of a number, a swatch of a color, and the step a setting is nearest.
 */
export function useSkySteps(): UseSkyStepsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    const createStepItems = (control: SkySliderControl): CascaderNode[] => {
      const steps: CascaderNode[] = [];
      const spread = control.maximum - control.minimum;
      const decimals = String(control.step).split(".")[1]?.length ?? 0;
      const seen = new Set<number>();

      for (let index = 0; index < STEP_COUNT; index += 1) {
        const step = Number(
          (control.minimum + (spread * index) / (STEP_COUNT - 1)).toFixed(
            decimals,
          ),
        );

        if (!seen.has(step)) {
          seen.add(step);
          steps.push({
            label: `${String(step)}${control.unit}`,
            radio: true,
            value: `setting:${control.key}=${String(step)}`,
          });
        }
      }

      return steps;
    };
    const createSliderItem = (control: SkySliderControl): CascaderNode => ({
      children: createStepItems(control),
      label: control.label,
      value: `branch:${control.key}`,
    });
    const createSwatchItems = (control: SkyColorControl): CascaderNode[] => {
      const swatches: CascaderNode[] = [];

      for (const swatch of COLOR_SWATCHES) {
        swatches.push({
          icon: createElement("span", {
            "aria-hidden": "true",
            className: "inline-block size-3 rounded-full border",
            style: { backgroundColor: swatch.value },
          }),
          label: swatch.label,
          radio: true,
          value: `setting:${control.key}=${swatch.value}`,
        });
      }

      return swatches;
    };
    const findNearestStep = (
      control: SkySliderControl,
      value: number,
    ): number => {
      const spread = control.maximum - control.minimum;
      const decimals = String(control.step).split(".")[1]?.length ?? 0;
      const clamped = Math.min(
        Math.max(value, control.minimum),
        control.maximum,
      );
      const index = Math.round(
        ((clamped - control.minimum) / spread) * (STEP_COUNT - 1),
      );

      return Number(
        (control.minimum + (spread * index) / (STEP_COUNT - 1)).toFixed(
          decimals,
        ),
      );
    };

    return {
      createSliderItem,
      createStepItems,
      createSwatchItems,
      findNearestStep,
    };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
