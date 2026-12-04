import { useMemo } from "react";

import {
  COLOR_DIGITS_PATTERN,
  DEFAULT_OPTIONS,
  LINE_OPACITY_RANGE,
  LINE_WIDTH_RANGE,
} from "../../../../night-sky.constants";

import type { NightSkyOverrides } from "../../../../use-night-sky.types";
import type {
  UseStrokesDependencies,
  UseStrokesResult,
} from "./use-strokes.types";

// 🧩 Hook

/**
 * Holds isHexadecimalColor, isFiniteNumber, clampNumber, readStroke, readStrokes.
 */
export function useStrokes(
  dependencies: Readonly<UseStrokesDependencies>,
): UseStrokesResult {
  // 🪝 Hooks
  const { normalizeHexadecimalColor } = dependencies;

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** Whether a value is text of three or six hexadecimal digits. */
    const isHexadecimalColor = (value: unknown): boolean => {
      return typeof value === "string" && COLOR_DIGITS_PATTERN.test(value);
    };
    /** Whether a value is a finite number. */
    const isFiniteNumber = (value: unknown): value is number => {
      return typeof value === "number" && Number.isFinite(value);
    };
    /** Reads a number clamped to a range, or the fallback. */
    const clampNumber = (
      value: unknown,
      range: { maximum: number; minimum: number },
      fallback: number,
    ): number => {
      return isFiniteNumber(value)
        ? Math.min(range.maximum, Math.max(range.minimum, value))
        : fallback;
    };
    /**
     * Reads one stroke from the link: `<prefix>Color`, `Opacity` and `Width`, clamped.
     */
    const readStroke = (
      search: Readonly<Record<string, unknown>>,
      prefix: "skyfield.ecliptic" | "skyfield.line",
      fallback: { color: string; opacity: number; width: number },
    ): {
      color: string;
      opacity: number;
      rejected: string[];
      width: number;
    } => {
      const [colorKey, opacityKey, widthKey] = [
        `${prefix}Color`,
        `${prefix}Opacity`,
        `${prefix}Width`,
      ];
      const checks = [
        [colorKey, isHexadecimalColor(search[colorKey])],
        [opacityKey, isFiniteNumber(search[opacityKey])],
        [widthKey, isFiniteNumber(search[widthKey])],
      ] as const;

      return {
        color: normalizeHexadecimalColor(search[colorKey], fallback.color),
        opacity: clampNumber(
          search[opacityKey],
          LINE_OPACITY_RANGE,
          fallback.opacity,
        ),
        rejected: checks
          .filter(([key, read]) => search[key] !== undefined && !read)
          .map(([key]) => key),
        width: clampNumber(search[widthKey], LINE_WIDTH_RANGE, fallback.width),
      };
    };
    /** Reads how the figures and the ecliptic are stroked. */
    const readStrokes = (
      search: Readonly<Record<string, unknown>>,
    ): Pick<
      NightSkyOverrides,
      | "eclipticColor"
      | "eclipticOpacity"
      | "eclipticWidth"
      | "lineColor"
      | "lineOpacity"
      | "lineWidth"
      | "rejectedKeys"
    > => {
      const line = readStroke(search, "skyfield.line", {
        color: DEFAULT_OPTIONS.lineColor,
        opacity: DEFAULT_OPTIONS.lineOpacity,
        width: DEFAULT_OPTIONS.lineWidth,
      });
      const ecliptic = readStroke(search, "skyfield.ecliptic", {
        color: DEFAULT_OPTIONS.eclipticColor,
        opacity: DEFAULT_OPTIONS.eclipticOpacity,
        width: DEFAULT_OPTIONS.eclipticWidth,
      });

      return {
        eclipticColor: ecliptic.color,
        eclipticOpacity: ecliptic.opacity,
        eclipticWidth: ecliptic.width,
        lineColor: line.color,
        lineOpacity: line.opacity,
        lineWidth: line.width,
        rejectedKeys: [...line.rejected, ...ecliptic.rejected],
      };
    };

    return { clampNumber, readStrokes };
  }, [normalizeHexadecimalColor]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
