import { RectangleHorizontal, Shapes, Type } from "lucide-react";

// ♟️ Constants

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

/**
 * What each state is called, and so what the control says when its next click moves to it: Icon is the slim row of icons and counts, Name adds each group's name, Card opens every group as a card.
 */
export const ALL_DAY_LABELS: Readonly<
  Record<(typeof ALL_DAY_MODES)[number], string>
> = {
  contracted: "Icon",
  expanded: "Card",
  grouped: "Name",
};

/**
 * The icon of each state, which the control draws for the state its click moves to.
 */
export const ALL_DAY_MODE_ICONS = {
  contracted: Shapes,
  expanded: RectangleHorizontal,
  grouped: Type,
} as const;

/**
 * The pixels between chips of the slim row, and the room kept for its "+N" button.
 */
export const FIT_GAP = 4;
export const FIT_MORE_WIDTH = 36;

/**
 * The tallest the row grows before it scrolls.
 */
export const ALL_DAY_MAX_HEIGHT = "max-h-[40vh]";

/**
 * What the row's button says, and a bar of the month's says in its place.
 */
export const ALL_DAY_NAME = "All day";
