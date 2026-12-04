import { useMemo } from "react";

import { CONSTELLATION_CHOICES } from "../../../components/calendar-controls/calendar-display-menu/calendar-display-menu.constants";
import { useNightSkyControls } from "../../calendar/use-night-sky/hooks/use-night-sky-controls/use-night-sky-controls";
import { useNightSkyInput } from "../../calendar/use-night-sky/hooks/use-night-sky-input/use-night-sky-input";
import { useSkyLeaf } from "../use-sky-leaf/use-sky-leaf";

import type { DisplayChoices } from "../../../components/calendar-controls/calendar-display-menu/calendar-display-menu.types";
import type { UseCalendarDisplayResult } from "../../calendar/use-calendar-display/use-calendar-display.types";
import type { SkySearchChange } from "../../calendar/use-night-sky/hooks/use-night-sky-controls/night-sky-controls.types";
import type { UseDisplayLeafResult } from "./use-display-leaf.types";

// 🧩 Hook

/**
 * Writes a pick from the Display menu to the link: a switch flips, and one of several is set.
 */
export function useDisplayLeaf(): UseDisplayLeafResult {
  // 🪝 Hooks
  const { normalizeConstellationName } = useNightSkyInput();

  const { toConstellationsChange, toEclipticChange, toVisibilityChange } =
    useNightSkyControls({ normalizeConstellationName });

  const { applySkyLeaf } = useSkyLeaf();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    const applyDisplayLeaf = (
      leaf: string,
      context: Readonly<{
        choices: DisplayChoices;
        handlers: UseCalendarDisplayResult["handlers"];
        onSkyChange: (change: SkySearchChange) => void;
      }>,
    ): void => {
      const { choices, handlers, onSkyChange } = context;
      const skyContext = {
        listing: choices.listing,
        onSkyChange,
        settings: choices.sky,
      };
      const colon = leaf.indexOf(":");
      const group = colon === -1 ? leaf : leaf.slice(0, colon);
      const value = colon === -1 ? "" : leaf.slice(colon + 1);
      const actions: Readonly<Record<string, () => void>> = {
        colors: () => {
          handlers.handleColorsChange(!choices.colors);
        },
        compare: () => {
          handlers.handleCompareChange(!choices.compare);
        },
        constellation: () => {
          applySkyLeaf(group, value, skyContext);
        },
        constellations: () => {
          const choice = CONSTELLATION_CHOICES.find(
            (candidate) => candidate.value === value,
          );

          if (choice !== undefined) {
            onSkyChange(toConstellationsChange(choice.words));
          }
        },
        setting: () => {
          applySkyLeaf(group, value, skyContext);
        },
        sky: () => {
          if (value === "visible") {
            onSkyChange(toVisibilityChange(choices.sky.off));
          } else if (value === "ecliptic") {
            onSkyChange(toEclipticChange(!choices.sky.ecliptic));
          } else {
            applySkyLeaf(group, value, skyContext);
          }
        },
        symbols: () => {
          handlers.handleSymbolsChange(
            value === "emojis" ? "emojis" : "glyphs",
          );
        },
      };

      actions[group]?.();
    };

    return { applyDisplayLeaf };
  }, [
    applySkyLeaf,
    toConstellationsChange,
    toEclipticChange,
    toVisibilityChange,
  ]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
