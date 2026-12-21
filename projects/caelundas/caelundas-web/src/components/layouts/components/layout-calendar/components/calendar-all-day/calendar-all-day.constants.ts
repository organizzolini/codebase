import { RectangleHorizontal, Shapes, Type } from "lucide-react";

// 🔐 Private Constants

// 🔑 Public Constants

/**
 * The all-day row's states, least first.
 */
export const ALL_DAY_MODES = ["contracted", "grouped", "expanded"] as const;

/**
 * The state after each, wrapping back to the slim row.
 */
export const NEXT_ALL_DAY_MODE: Readonly<
  Record<(typeof ALL_DAY_MODES)[number], (typeof ALL_DAY_MODES)[number]>
> = {
  contracted: "grouped",
  expanded: "contracted",
  grouped: "expanded",
};

/** Each state's name, shown for its next click. */
export const ALL_DAY_LABELS: Readonly<
  Record<(typeof ALL_DAY_MODES)[number], string>
> = {
  contracted: "Icon",
  expanded: "Card",
  grouped: "Name",
};

/** Each state's icon, drawn for the state a click moves to. */
export const ALL_DAY_MODE_ICONS = {
  contracted: Shapes,
  expanded: RectangleHorizontal,
  grouped: Type,
} as const;

/** Pixels between slim-row pills, and kept for its "+N" button. */
export const FIT_GAP = 4;
export const FIT_MORE_WIDTH = 36;

/**
 * The all-day row's classes, unless it is handed its own.
 */
export const ALL_DAY_ROW_CLASS_NAME = "flex min-h-9 min-w-0 flex-1";

/**
 * The icon row's classes, unless it is handed its own.
 */
export const ALL_DAY_ICONS_CLASS_NAME = "flex min-w-0 flex-col gap-1";

/**
 * The tallest the row grows before it scrolls.
 */
export const ALL_DAY_MAX_HEIGHT = "max-h-[40vh]";

/** The row button's label, and a month bar's in its place. */
export const ALL_DAY_NAME = "All day";
