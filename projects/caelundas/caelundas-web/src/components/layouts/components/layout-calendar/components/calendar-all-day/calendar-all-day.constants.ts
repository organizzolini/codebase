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
 * The all-day section's classes, unless it is handed its own.
 */
export const ALL_DAY_CLASS_NAME = "flex max-h-[40vh] min-w-0 flex-1 flex-col";

/**
 * The cell before each row, as wide as the hour labels.
 */
export const ALL_DAY_GUTTER_CLASS_NAME =
  "text-muted-foreground flex w-(--ec-gutter-width,4.5rem) shrink-0 flex-col overflow-hidden border-e px-0.5";

/**
 * The icon row's classes, unless it is handed its own.
 */
export const ALL_DAY_ICONS_CLASS_NAME = "flex min-w-0 flex-col gap-1";

/** The row button's label, and a month bar's in its place. */
export const ALL_DAY_NAME = "All day";

/** The name of the row of what runs through the whole week. */
export const ALL_WEEK_NAME = "All week";
