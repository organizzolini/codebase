import type { CalendarEventRecord } from "../../../calendar-frame/events-api.types";

// 🏷️ Types

/**
 * One color of a scheme and what it stands for.
 */
export interface ColorLegendEntry {
  color: string;
  key: string;
  label: string;
}

/**
 * The legend's colors, and the color an event gets.
 */
export interface ColorScheme {
  colorOf: (event: CalendarEventRecord) => null | string;
  legend: readonly ColorLegendEntry[];
}

/**
 * How one grouping level colors events.
 */
export interface LevelPainter {
  colorOf: (event: CalendarEventRecord) => null | string;
  legend: ColorLegendEntry[];
  tops: number;
}

/**
 * A color as oklch lightness, chroma and hue.
 */
export interface OklchColor {
  chroma: number;
  hue: number;
  lightness: number;
}
