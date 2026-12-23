// 🔐 Private Constants

// 🔑 Public Constants

/** Width and height of the cached glow image. */
export const GLOW_SPRITE_PIXELS = 128;

/** The one glow image, drawn again at each bright star. */
export const GLOW_SPRITES: { glow?: HTMLCanvasElement | undefined } = {};

/** Loading icons by url. */
export const ICON_IMAGES = new Map<string, HTMLImageElement>();

/** Heard when an icon arrives, so the sky that skipped it repaints. */
export const ICON_LISTENERS = new Set<() => void>();

/** Icons that have arrived, so none is missed before subscribing. */
export const ICON_LOADS = { count: 0 };

/** Icon sizes round up to this, so a zoom makes few copies. */
export const ICON_PIXEL_STEP = 4;

/** Widest and narrowest turn one painting of a drifting sky covers. */
export const DRIFT_SPAN_DEGREES = { maximum: 5, minimum: 1 } as const;

/** Most pixels a canvas's backing store may hold, Safari's limit. */
export const MAXIMUM_CANVAS_PIXELS = 16_777_216;

/** Width of the outline behind words. */
export const SKYFIELD_HALO_WIDTH = 3.5;

/** Font stack of the tuning view's words. */
export const SKYFIELD_TUNING_FONT = "IBM Plex Mono, ui-monospace, monospace";

/** Tinted icons by url, color and pixel size. */
export const TINTED_ICONS = new Map<string, HTMLCanvasElement>();
