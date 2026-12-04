import { useMemo } from "react";

import { COLOR_PALETTE } from "../../../../../components/calendar-display/events-calendar/components/calendar-color-schemes/calendar-color-schemes.constants";
import { useGroupNames } from "../../../../query/use-event-groups/hooks/use-group-names/use-group-names";
import { useColorPick } from "../use-color-pick/use-color-pick";

import { useColorLegend } from "./hooks/use-color-legend/use-color-legend";

import type { UseColorPaletteResult } from "./use-color-palette.types";

// 🧩 Hook

/**
 * Picks colors from the palette, for tags and for values.
 */
export function useColorPalette(): UseColorPaletteResult {
  // 🪝 Hooks

  const { formatDerivedKey } = useGroupNames();

  const { pickColor } = useColorPick();

  const { listValues } = useColorLegend({ formatDerivedKey, pickColor });

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    const hashColor = (key: string): string => {
      let hash = 0;

      for (const character of key) {
        hash =
          (hash * 31 + Number(character.codePointAt(0))) %
          COLOR_PALETTE.length ** 4;
      }

      return pickColor(hash);
    };

    return { hashColor, listValues, pickColor };
  }, [formatDerivedKey, pickColor, listValues]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
