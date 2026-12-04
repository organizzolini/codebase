// ♟️ Constants

/** The box at rest, sized like the list's checkboxes. */
export const BOX_CLASS_NAME =
  "border-input focus-visible:ring-ring flex size-4 shrink-0 items-center justify-center border transition-colors outline-none focus-visible:ring-2";

/** A ticked box's solid fill, its tick pinned against a highlighted row. */
export const BOX_ON_CLASS_NAME =
  "bg-primary border-primary text-primary-foreground! **:text-primary-foreground! hover:bg-primary";

/**
 * What an empty box adds: no fill, held under the pointer.
 */
export const BOX_EMPTY_CLASS_NAME = "bg-transparent hover:bg-transparent";

/** What a disabled box adds: a disabled row's gray. */
export const BOX_DISABLED_CLASS_NAME = "cursor-default opacity-50";

/**
 * The fill of a box by its state.
 */
export const BOX_FILLS = {
  checked: BOX_ON_CLASS_NAME,
  empty: BOX_EMPTY_CLASS_NAME,
} as const;
