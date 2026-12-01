// ♟️ Constants

/**
 * The box at rest: the size, border and shape of the list's own checkboxes.
 */
export const BOX_CLASS_NAME =
  "border-input focus-visible:ring-ring flex size-4 shrink-0 items-center justify-center border transition-colors outline-none focus-visible:ring-2";

/**
 * What a ticked or partly ticked box adds: the fill of a picked row.
 */
export const BOX_ON_CLASS_NAME =
  "bg-primary border-primary text-primary-foreground";

/**
 * What a box that cannot be pressed adds, the same gray as a row that cannot be picked.
 */
export const BOX_DISABLED_CLASS_NAME = "opacity-50";
