import { useNavigate } from "@tanstack/react-router";

import { mergeLayoutSearch } from "../../use-layout-params.utilities";

import {
  toAllDayChange,
  toColorsChange,
  toSymbolsChange,
} from "./use-displaying.utilities";

import type { LayoutChange } from "../../use-layout-params.types";
import type { UseDisplayingResult } from "./use-displaying.types";

// 🧩 Hook

/**
 * Writes the calendar's look in place, so a change of color or symbols does not fill the history.
 */
export function useDisplaying(): UseDisplayingResult {
  // 🪝 Hooks
  const navigate = useNavigate({ from: "/" });

  // 🏗 Setup

  // 💪 Handlers
  const write = (change: LayoutChange): void => {
    void navigate({ replace: true, search: mergeLayoutSearch(change) });
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    handleAllDayModeChange: (mode) => {
      write(toAllDayChange(mode));
    },
    handleColorsChange: (enabled) => {
      write(toColorsChange(enabled));
    },
    handleSymbolsChange: (symbols) => {
      write(toSymbolsChange(symbols));
    },
  };
}
