import { ChevronsDown, ChevronsUp, Layers } from "lucide-react";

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
 * What the control's tooltip calls each state.
 */
export const ALL_DAY_LABELS: Readonly<
  Record<(typeof ALL_DAY_MODES)[number], string>
> = {
  contracted: "one row of counts",
  expanded: "every event",
  grouped: "grouped",
};

/**
 * What the control says its next click does, by the state it is in: Group from the slim row, Expand from the groups, Collapse from every event.
 */
export const ALL_DAY_ACTIONS: Readonly<
  Record<(typeof ALL_DAY_MODES)[number], string>
> = {
  contracted: "Group",
  expanded: "Collapse",
  grouped: "Expand",
};

/**
 * The icon of what the next click does, by the state the row is in.
 */
export const ALL_DAY_ACTION_ICONS = {
  contracted: Layers,
  expanded: ChevronsUp,
  grouped: ChevronsDown,
} as const;

/**
 * The tallest the row grows before it scrolls.
 */
export const ALL_DAY_MAX_HEIGHT = "max-h-[40vh]";
