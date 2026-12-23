// 🔐 Private Constants

// 🔑 Public Constants

/** Icon sizes round up to this, so a zoom makes few copies. */
export const ICON_PIXEL_STEP = 4;

/** Loading icons by url. */
export const ICON_IMAGES = new Map<string, HTMLImageElement>();

/** Icons that have arrived, so none is missed before subscribing. */
export const ICON_LOADS = { count: 0 };

/** Heard when an icon arrives, so the sky that skipped it repaints. */
export const ICON_LISTENERS = new Set<() => void>();

/** Tinted icons by url, color and pixel size. */
export const TINTED_ICONS = new Map<string, HTMLCanvasElement>();

/** The dark outline behind words and about bodies. */
export const SKYFIELD_HALO_COLOR = "#04060f";

/** Width of the outline behind words. */
export const SKYFIELD_HALO_WIDTH = 3.5;

/** Font stack for upright astronomical symbols. */
export const SKYFIELD_SYMBOL_FONT =
  "'Apple Symbols','Symbol',system-ui,sans-serif";
