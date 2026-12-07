// 🔐 Private Constants

// 🔑 Public Constants

/**
 * One query strip's height in pixels: its 2rem button and the toolbar's 1rem of padding, the least of the toolbar that stays in view.
 */
export const STRIP_HEIGHT = 48;

/**
 * Pins the toolbar over what scrolls beneath it, with no background of its own; the hook sets how far it rises.
 */
export const STICKY_STYLE = {
  position: "sticky",
  zIndex: 30,
} as const;
