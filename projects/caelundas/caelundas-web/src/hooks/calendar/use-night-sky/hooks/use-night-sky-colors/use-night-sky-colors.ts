import { useMemo } from "react";

import { COLOR_DIGITS_PATTERN } from "../../night-sky.constants";

import type { UseNightSkyColorsResult } from "./use-night-sky-colors.types";

// 🧩 Hook

/**
 * Normalizes a hexadecimal color.
 */
export function useNightSkyColors(): UseNightSkyColorsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** Reads a three or six digit hexadecimal color as lowercase `#rrggbb`. */
    const normalizeHexadecimalColor = (
      value: unknown,
      fallback: string,
    ): string => {
      if (typeof value !== "string" || !COLOR_DIGITS_PATTERN.test(value)) {
        return fallback;
      }

      const digits = value.replace("#", "").toLowerCase();
      const full =
        digits.length === 3
          ? Array.from(digits, (digit) => `${digit}${digit}`).join("")
          : digits;

      return `#${full}`;
    };

    return { normalizeHexadecimalColor };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
