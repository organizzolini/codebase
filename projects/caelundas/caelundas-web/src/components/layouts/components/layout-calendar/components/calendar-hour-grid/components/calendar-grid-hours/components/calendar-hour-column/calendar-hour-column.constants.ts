import type { CSSProperties } from "react";

// 🔐 Private Constants

const HOURS_PER_DAY = 24;

// 🔑 Public Constants

/** An event's box: short on one line, longer stacked, ringed beside others. */
export const CHIP_CLASS_NAMES = {
  compact: "h-full gap-1 py-0 leading-4",
  ringed: "ring-background ring-1",
  stacked: "h-full flex-col items-start justify-start gap-0 py-1",
} as const;

/** The length, in minutes, an event's box stacks its lines from. */
export const COMPACT_MINUTES = 45;

/** A whole day's height, ruled at each hour. */
export const HOUR_COLUMN_STYLE: CSSProperties = {
  backgroundImage:
    "repeating-linear-gradient(to bottom, transparent, transparent calc(var(--ec-hour-height) - 1px), var(--color-border) calc(var(--ec-hour-height) - 1px), var(--color-border) var(--ec-hour-height))",
  height: `calc(var(--ec-hour-height) * ${String(HOURS_PER_DAY)})`,
};

/** The layer of the first lane, each next one above it. */
export const LANE_LAYER = 10;
