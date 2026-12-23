import type { MetricUnit } from "../../../../graphql/generated/operations";

// 🔐 Private Constants

// 🔑 Public Constants

/**
 * The slugs each metric layout opens with, in order.
 */
export const DEFAULT_METRICS: Readonly<
  Record<"charts" | "totals", readonly string[]>
> = {
  charts: ["events", "unique-names", "duration"],
  totals: [
    "events",
    "unique-names",
    "unique-tags",
    "days-with-events",
    "duration",
    "average-duration",
    "longest-duration",
  ],
};

/**
 * The picker's branches, one for each unit.
 */
export const METRIC_BRANCHES = [
  { icon: "hash", label: "Counts", unit: "COUNT", value: "branch:counts" },
  {
    icon: "timer",
    label: "Durations",
    unit: "DURATION",
    value: "branch:durations",
  },
  {
    icon: "percent",
    label: "Share of time",
    unit: "NONE",
    value: "branch:shares",
  },
  {
    icon: "calendar-clock",
    label: "Times",
    unit: "INSTANT",
    value: "branch:times",
  },
] as const satisfies readonly {
  icon: string;
  label: string;
  unit: MetricUnit;
  value: string;
}[];

/**
 * What a metric's slug looks like: lowercase words joined by hyphens.
 */
export const METRIC_SLUG_PATTERN = /^[a-z][\da-z]*(?:-[\da-z]+)*$/u;

/**
 * Formats an instant's date and time, by zone.
 */
export const INSTANT_FORMATS = new Map<string, Intl.DateTimeFormat>();

/**
 * Writes counts with a thousands separator.
 */
export const COUNT_FORMAT = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 0,
});

/**
 * Writes a percent with at most one decimal.
 */
export const PERCENT_FORMAT = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 1,
});

/**
 * Writes a share of time with one decimal.
 */
export const SHARE_FORMAT = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 1,
  minimumFractionDigits: 1,
});

/**
 * What an unknown number reads as.
 */
export const EMPTY_VALUE = "–";

/**
 * Milliseconds in a minute.
 */
export const MINUTE_MILLISECONDS = 60_000;
