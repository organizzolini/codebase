// 🔐 Private Constants

// 🔑 Public Constants

/** Screen pixels within which an aspect or eclipse line is hit. */
export const ASPECT_PIXELS = 12;

/** Simple, compound and eclipse chords. */
export const ASPECT_SELECTOR =
  '[data-layer="aspects"] polyline[data-aspect], [data-layer="eclipses"] polyline[data-eclipse]';

/** Screen pixels within which a body is hit. */
export const BODY_PIXELS = 18;

/** Stars brighter than this are as easy to click as named ones. */
export const BRIGHT_MAGNITUDE = 3;

/** Screen pixels within which a constellation line is hit. */
export const CONSTELLATION_PIXELS = 16;

/** Constellation figure lines. */
export const CONSTELLATION_SELECTOR = "[data-constellation] polyline";

/** Targets this close in distance tie, and the top one wins. */
export const DRAWN_OVER_PIXELS = 0.5;

/** Screen pixels within which a faint unnamed star is clicked. */
export const FAINT_STAR_PIXELS = 4;

/** Screen pixels around a label that still click it. */
export const LABEL_PIXELS = 4;

/** Screen pixels within which a star is hit. */
export const STAR_PIXELS = 10;
