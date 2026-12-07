import { useMemo } from "react";

import {
  FONT_SIZE_KEY,
  FONT_SIZES,
} from "../../../components/reader/font-size-control/font-size-control.constants";

import type { FontSize } from "../../../components/reader/font-size-control/font-size-control.types";
import type { UseFontSizeResult } from "./use-font-size.types";

// 🧩 Hook

/**
 * Reads, steps and writes the reader's font size.
 */
export function useFontSize(): UseFontSizeResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * Remembers the chosen size in this browser, if storage allows.
     */
    const writeFontSize = (size: FontSize): void => {
      try {
        globalThis.localStorage.setItem(FONT_SIZE_KEY, size);
      } catch {
        // Storage is unavailable or full: the size lasts until reload.
      }
    };
    /** The size one step up or down, staying within the range. */
    const stepFontSize = (size: FontSize, step: -1 | 1): FontSize => {
      const next = FONT_SIZES.indexOf(size) + step;

      return FONT_SIZES[next] ?? size;
    };
    /** The font size this browser chose, or undefined. */
    const readFontSize = (): FontSize | undefined => {
      try {
        const stored = globalThis.localStorage.getItem(FONT_SIZE_KEY);

        return FONT_SIZES.find((size) => size === stored);
      } catch {
        return undefined;
      }
    };

    return { readFontSize, stepFontSize, writeFontSize };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
