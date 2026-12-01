// ♟️ Constants

/**
 * The button at rest, an outline icon: nothing beneath is picked.
 */
export const BUTTON_CLASS_NAME =
  "text-muted-foreground flex size-5 shrink-0 items-center justify-center rounded-sm disabled:opacity-50";

/**
 * What the button adds by how much beneath is picked: a hover tint for none, a half-filled tint for some, a solid fill for all.
 */
export const BUTTON_LEVEL_CLASS_NAMES = {
  all: "bg-primary text-primary-foreground",
  none: "hover:bg-accent",
  some: "text-primary ring-primary/40 bg-[linear-gradient(to_top,color-mix(in_oklab,var(--primary)_30%,transparent)_50%,transparent_50%)] ring-1",
} as const;

/**
 * The chip right of a parent that counts the leaves picked beneath it: small, muted, compact, never wider than its digits.
 */
export const COUNT_BADGE_CLASS_NAME =
  "bg-muted text-muted-foreground ms-2 shrink-0 rounded-sm px-1 text-[0.6875rem] leading-4 whitespace-nowrap tabular-nums";
