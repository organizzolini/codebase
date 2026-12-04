import { useMemo } from "react";

import { COLOR_SWATCHES } from "../../../components/calendar-controls/calendar-display-menu/calendar-display-menu.constants";
import {
  SKY_COLORS,
  SKY_SLIDERS,
} from "../../calendar/use-night-sky/hooks/use-night-sky-controls/night-sky-controls.constants";
import { useNightSkyControls } from "../../calendar/use-night-sky/hooks/use-night-sky-controls/use-night-sky-controls";
import { useNightSkyInput } from "../../calendar/use-night-sky/hooks/use-night-sky-input/use-night-sky-input";
import { useSkySteps } from "../use-sky-steps/use-sky-steps";

import type { ConstellationListing } from "../../calendar/use-night-sky/night-sky.types";
import type { NightSkyOverrides } from "../../calendar/use-night-sky/use-night-sky.types";
import type { UseSkyValueResult } from "./use-sky-value.types";

// 🧩 Hook

/**
 * What the Sky's list ticks: its switches, the figures drawn, each setting's nearest value and each color it is set to.
 */
export function useSkyValue(): UseSkyValueResult {
  // 🪝 Hooks
  const { normalizeConstellationName } = useNightSkyInput();

  const { listShownFigures } = useNightSkyControls({
    normalizeConstellationName,
  });

  const { findNearestStep } = useSkySteps();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    const toSkyValue = (
      settings: NightSkyOverrides,
      listing: readonly ConstellationListing[],
    ): string[] => {
      const value: string[] = [];

      if (!settings.off) {
        value.push("sky:visible");
      }

      if (settings.ecliptic) {
        value.push("sky:ecliptic");
      }

      for (const name of listShownFigures(settings.constellations, listing)) {
        value.push(`constellation:${name}`);
      }

      for (const control of SKY_SLIDERS) {
        value.push(
          `setting:${control.key}=${String(findNearestStep(control, settings[control.field]))}`,
        );
      }

      for (const control of SKY_COLORS) {
        for (const swatch of COLOR_SWATCHES) {
          if (swatch.value === settings[control.field].toLowerCase()) {
            value.push(`setting:${control.key}=${swatch.value}`);
          }
        }
      }

      return value;
    };

    return { toSkyValue };
  }, [findNearestStep, listShownFigures]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
