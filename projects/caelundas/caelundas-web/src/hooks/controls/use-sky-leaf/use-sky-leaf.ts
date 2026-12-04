import { useMemo } from "react";

import {
  SKY_COLORS,
  SKY_SLIDERS,
} from "../../calendar/use-night-sky/hooks/use-night-sky-controls/night-sky-controls.constants";
import { useNightSkyControls } from "../../calendar/use-night-sky/hooks/use-night-sky-controls/use-night-sky-controls";
import { useNightSkyInput } from "../../calendar/use-night-sky/hooks/use-night-sky-input/use-night-sky-input";

import type { SkySearchChange } from "../../calendar/use-night-sky/hooks/use-night-sky-controls/night-sky-controls.types";
import type { ConstellationListing } from "../../calendar/use-night-sky/night-sky.types";
import type { NightSkyOverrides } from "../../calendar/use-night-sky/use-night-sky.types";
import type { UseSkyLeafResult } from "./use-sky-leaf.types";

// 🧩 Hook

/**
 * Writes a pick from the Sky's options to the link.
 */
export function useSkyLeaf(): UseSkyLeafResult {
  // 🪝 Hooks
  const { normalizeConstellationName } = useNightSkyInput();

  const {
    toConstellationsChange,
    toggleFigure,
    toResetChange,
    toSkyParameterChange,
  } = useNightSkyControls({ normalizeConstellationName });

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    const applySkyLeaf = (
      group: string,
      value: string,
      context: Readonly<{
        listing: readonly ConstellationListing[];
        onSkyChange: (change: SkySearchChange) => void;
        settings: NightSkyOverrides;
      }>,
    ): void => {
      const { listing, onSkyChange, settings } = context;

      if (group === "constellation") {
        onSkyChange(
          toConstellationsChange(
            toggleFigure(settings.constellations, listing, value),
          ),
        );
      } else if (group === "sky") {
        onSkyChange(toResetChange());
      } else {
        const separator = value.indexOf("=");
        const key = value.slice(0, separator);
        const picked = value.slice(separator + 1);
        const slider = SKY_SLIDERS.find((candidate) => candidate.key === key);
        const parameter =
          slider ?? SKY_COLORS.find((candidate) => candidate.key === key);

        if (parameter !== undefined) {
          onSkyChange(
            toSkyParameterChange(
              parameter.key,
              slider === undefined ? picked : Number(picked),
            ),
          );
        }
      }
    };

    return { applySkyLeaf };
  }, [
    toConstellationsChange,
    toggleFigure,
    toResetChange,
    toSkyParameterChange,
  ]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
