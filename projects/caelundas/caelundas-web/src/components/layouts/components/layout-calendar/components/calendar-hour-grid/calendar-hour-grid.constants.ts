// 🔐 Private Constants

const HOURS_PER_DAY = 24;
const MINUTES_PER_HOUR = 60;

// 🔑 Public Constants

/** The least width of a group's column, in pixels, its heading needs. */
export const COLUMN_WIDTH = 120;

/** The pixels each event side by side adds to its column. */
export const LANE_WIDTH = 56;

/** The width of a phone's week, in pixels, which scrolls sideways. */
export const PHONE_WEEK_WIDTH = 672;

/** The width the days take until the page is measured. */
export const UNMEASURED_WIDTH = 1024;

/** Marks each scroller that moves sideways with the others. */
export const SIDEWAYS_ATTRIBUTE = "data-grid-sideways";

/** Marks the headings, which cover the hours the page scrolls behind them. */
export const HEADINGS_ATTRIBUTE = "data-grid-headings";

/** Marks the scroller the hours are in, whose width the days share. */
export const HOURS_ATTRIBUTE = "data-grid-hours";

/** Marks the hours and their labels, which move up and down together. */
export const UPWARD_ATTRIBUTE = "data-grid-upward";

/** Scrolls without a bar, as another row's moves it. */
export const NO_BAR_CLASS_NAME =
  "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden";

/** Keeps the headings on screen as the page scrolls, over the events. */
export const STICKY_HEADINGS_CLASS_NAME = "bg-background sticky top-0 z-20";

/** The line after a column, stronger after a divided day's last. */
export const EDGE_LINES = {
  column: "border-e",
  day: "border-e-2 border-e-foreground/25",
} as const;

/** Where each hour label stands, in minutes from midnight. */
export const HOUR_SLOTS: number[] = Array.from(
  { length: HOURS_PER_DAY },
  (_, hour) => hour * MINUTES_PER_HOUR,
);

/**
 * The day the hours are labeled by, on which no clocks change.
 */
export const LABEL_DAYS: Date[] = [new Date("2026-01-15T12:00:00Z")];
