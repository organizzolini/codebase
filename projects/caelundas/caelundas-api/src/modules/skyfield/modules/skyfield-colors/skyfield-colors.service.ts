import { Injectable } from "@nestjs/common";

import {
  COLOR_BUCKET_HIGHEST,
  COLOR_BUCKET_LOWEST,
  COLOR_BUCKETS_PER_UNIT,
  COLOR_DIGITS_PATTERN,
  COLOR_INDEX_HIGHEST,
  COLOR_INDEX_LOWEST,
  COLOR_SEGMENTS,
  DEFAULT_OPTIONS,
  LAST_COLOR_SEGMENT,
  STAR_GLOW_DEFINITION,
} from "../../skyfield.constants";

/**
 * Reads the colors a query gives and writes the SVG definitions that use
 * them, so nothing but `#rrggbb` can reach the markup.
 */
@Injectable()
export class SkyfieldColorsService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * Rounds a color index to the bucket whose stars share one color.
   */
  public colorBucketOf(colorIndex: number): number {
    return Math.max(
      COLOR_BUCKET_LOWEST,
      Math.min(
        COLOR_BUCKET_HIGHEST,
        Math.round(colorIndex * COLOR_BUCKETS_PER_UNIT),
      ),
    );
  }

  /**
   * Maps a B−V color index onto the blackbody ramp as a hexadecimal color.
   */
  public colorFromIndex(colorIndex: number): string {
    const clamped = Math.min(
      COLOR_INDEX_HIGHEST,
      Math.max(COLOR_INDEX_LOWEST, colorIndex),
    );
    const segment =
      COLOR_SEGMENTS.slice(0, -1).find(
        (candidate) => clamped <= candidate.to,
      ) ?? LAST_COLOR_SEGMENT;
    const fraction = (clamped - segment.from) / (segment.to - segment.from);
    const [fromRed, fromGreen, fromBlue] = segment.fromColor;
    const [toRed, toGreen, toBlue] = segment.toColor;
    const channels = [
      fromRed + (toRed - fromRed) * fraction,
      fromGreen + (toGreen - fromGreen) * fraction,
      fromBlue + (toBlue - fromBlue) * fraction,
    ];

    return `#${channels
      .map((channel) => Math.round(channel).toString(16).padStart(2, "0"))
      .join("")}`;
  }

  /**
   * Builds the sky gradient and star-glow definitions, with colors read as `#rrggbb`.
   */
  public formatSkyDefinitions(topColor: string, bottomColor: string): string {
    return (
      '<defs><linearGradient id="sky-background" x1="0" y1="0" x2="0" y2="1">' +
      `<stop offset="0" stop-color="${this.readColor(topColor, DEFAULT_OPTIONS.backgroundTopColor)}"/>` +
      `<stop offset="1" stop-color="${this.readColor(bottomColor, DEFAULT_OPTIONS.backgroundBottomColor)}"/>` +
      `</linearGradient>${STAR_GLOW_DEFINITION}</defs>`
    );
  }

  /**
   * Reads a color as lowercase `#rrggbb`, else the fallback. Numbers are
   * never read, since the router mangles them.
   */
  public readColor(value: unknown, fallback: string): string {
    if (typeof value !== "string" || !COLOR_DIGITS_PATTERN.test(value)) {
      return fallback;
    }

    const digits = value.replace("#", "").toLowerCase();
    const full =
      digits.length === 3
        ? Array.from(digits, (digit) => `${digit}${digit}`).join("")
        : digits;

    return `#${full}`;
  }
}
