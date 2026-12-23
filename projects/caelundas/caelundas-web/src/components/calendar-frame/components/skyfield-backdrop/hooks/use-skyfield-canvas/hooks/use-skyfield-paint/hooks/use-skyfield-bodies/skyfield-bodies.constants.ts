// 🔐 Private Constants

// 🔑 Public Constants

/** How each group of aspect is stroked. */
export const ASPECT_STROKES = {
  compound: { alpha: 0.9, width: 2 },
  major: { alpha: 0.78, width: 1.35 },
  minor: { alpha: 0.6, dash: [4, 4], width: 1.35 },
  specialty: { alpha: 0.6, dash: [2, 3], width: 1.35 },
} as const;

/** Earth's axial tilt, as the API places the bodies with. */
export const OBLIQUITY_DEGREES = 23.44;
