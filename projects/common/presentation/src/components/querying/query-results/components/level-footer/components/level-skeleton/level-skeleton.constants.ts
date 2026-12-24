// 🔐 Private Constants

// 🔑 Public Constants

/** The grid cards are laid out in. */
export const CARD_GRID_CLASS_NAME =
  "grid grid-cols-[repeat(auto-fill,minmax(min(var(--query-card-width),100%),1fr))] gap-2";

/** How tall a heading's row of skeletons is, in pixels. */
export const HEADING_ROW_HEIGHT = 41;

/** How tall any other row of skeletons is, in pixels. */
export const ROW_HEIGHT = 37;

/** The most skeletons one level draws, however long its page. */
export const MOST_SKELETONS = 12;

/** A line of text's height, still for readers wanting less motion. */
export const BAR_CLASS_NAME = "h-5 motion-reduce:animate-none";
