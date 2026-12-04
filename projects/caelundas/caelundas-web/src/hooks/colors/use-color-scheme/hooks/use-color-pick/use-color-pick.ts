import { useMemo } from "react";

import { COLOR_PALETTE } from "../../../../../components/calendar-display/events-calendar/components/calendar-color-schemes/calendar-color-schemes.constants";

import type { UseColorPickResult } from "./use-color-pick.types";

// 🧩 Hook

/**
 * Picks a color from the palette by position.
 */
export function useColorPick(): UseColorPickResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    const pickColor = (position: number): string => {
      return String(COLOR_PALETTE[position % COLOR_PALETTE.length]);
    };

    return { pickColor };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
