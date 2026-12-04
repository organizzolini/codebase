import { useMemo } from "react";

import { CONSTELLATION_CHOICES } from "../../../components/calendar-controls/calendar-display-menu/calendar-display-menu.constants";
import {
  ANGLE_SLIDERS,
  BACKGROUND_COLORS,
  ECLIPTIC_COLOR,
  ECLIPTIC_SLIDERS,
  LINE_COLOR,
  LINE_SLIDERS,
  OPACITY_SLIDER,
  STAR_SLIDERS,
} from "../../calendar/use-night-sky/hooks/use-night-sky-controls/night-sky-controls.constants";
import { useSkySteps } from "../use-sky-steps/use-sky-steps";

import type {
  SkyColorControl,
  SkySliderControl,
} from "../../calendar/use-night-sky/hooks/use-night-sky-controls/night-sky-controls.types";
import type { ConstellationListing } from "../../calendar/use-night-sky/night-sky.types";
import type { UseSkyItemsResult } from "./use-sky-items.types";
import type { CascaderNode } from "@codebase/presentation";

// 🧩 Hook

/**
 * The Sky's options: whether it shows, which figures, and each setting as a few values to pick.
 */
export function useSkyItems(): UseSkyItemsResult {
  // 🪝 Hooks
  const { createSliderItem, createSwatchItems } = useSkySteps();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    const createSettingsBranch = (
      label: string,
      controls: Readonly<{
        colors: readonly SkyColorControl[];
        leaves: readonly CascaderNode[];
        sliders: readonly SkySliderControl[];
      }>,
    ): CascaderNode => {
      const children: CascaderNode[] = [...controls.leaves];

      for (const control of controls.sliders) {
        children.push(createSliderItem(control));
      }

      for (const control of controls.colors) {
        children.push({
          children: createSwatchItems(control),
          label: control.label,
          value: `branch:${control.key}`,
        });
      }

      return { children, label, value: `branch:sky-${label}` };
    };
    const createSkyItems = (
      listing: readonly ConstellationListing[],
    ): CascaderNode[] => {
      const zodiac: CascaderNode[] = [];
      const others: CascaderNode[] = [];
      const choices: CascaderNode[] = [];

      // Loops rather than mapping callbacks keep the call stacks shallow.
      for (const constellation of listing) {
        (constellation.zodiac ? zodiac : others).push({
          label: constellation.name,
          value: `constellation:${constellation.name}`,
        });
      }

      for (const choice of CONSTELLATION_CHOICES) {
        choices.push({
          label: choice.label,
          radio: true,
          value: `constellations:${choice.value}`,
        });
      }

      return [
        { label: "Show the skyfield", value: "sky:visible" },
        { label: "Default skyfield", value: "sky:reset" },
        createSliderItem(OPACITY_SLIDER),
        {
          children: [
            ...choices,
            {
              children: zodiac,
              label: "Zodiac figures",
              value: "branch:zodiac",
            },
            {
              children: others,
              label: "Other figures",
              value: "branch:others",
            },
          ],
          label: "Constellations",
          value: "branch:constellations",
        },
        createSettingsBranch("Ecliptic", {
          colors: [ECLIPTIC_COLOR],
          leaves: [{ label: "Show the ecliptic", value: "sky:ecliptic" }],
          sliders: ECLIPTIC_SLIDERS,
        }),
        createSettingsBranch("Constellation lines", {
          colors: [LINE_COLOR],
          leaves: [],
          sliders: LINE_SLIDERS,
        }),
        createSettingsBranch("Stars", {
          colors: [],
          leaves: [],
          sliders: STAR_SLIDERS,
        }),
        createSettingsBranch("Angles", {
          colors: [],
          leaves: [],
          sliders: ANGLE_SLIDERS,
        }),
        createSettingsBranch("Background", {
          colors: BACKGROUND_COLORS,
          leaves: [],
          sliders: [],
        }),
      ];
    };

    return { createSkyItems };
  }, [createSliderItem, createSwatchItems]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
