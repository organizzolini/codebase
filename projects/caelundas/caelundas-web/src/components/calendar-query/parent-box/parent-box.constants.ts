// ♟️ Constants

/**
 * The box at rest: the size, border and shape of the list's own checkboxes.
 */
export const BOX_CLASS_NAME =
  "border-input focus-visible:ring-ring flex size-4 shrink-0 items-center justify-center border transition-colors outline-none focus-visible:ring-2";

/**
 * What a ticked box adds: the solid fill of a picked row, held under the pointer.
 */
export const BOX_ON_CLASS_NAME =
  "bg-primary border-primary text-primary-foreground hover:bg-primary";

/**
 * What a partly ticked box adds: an outline and a primary dash on no fill, held under the pointer; only a full tick is solid.
 */
export const BOX_MIXED_CLASS_NAME =
  "bg-transparent border-primary text-primary hover:bg-transparent";

/**
 * What an empty box adds: no fill, held under the pointer.
 */
export const BOX_EMPTY_CLASS_NAME = "bg-transparent hover:bg-transparent";

/**
 * What a box that cannot be pressed adds, the same gray as a row that cannot be picked.
 */
export const BOX_DISABLED_CLASS_NAME = "cursor-default opacity-50";

/**
 * The fill of a box by its state.
 */
export const BOX_FILLS = {
  checked: BOX_ON_CLASS_NAME,
  empty: BOX_EMPTY_CLASS_NAME,
  mixed: BOX_MIXED_CLASS_NAME,
} as const;
