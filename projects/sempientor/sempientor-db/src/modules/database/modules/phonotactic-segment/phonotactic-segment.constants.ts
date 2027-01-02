// 🔐 Private Constants

// 🔑 Public Constants

/** Transformer that reads a bigint column back as a number. */
export const COUNT_TRANSFORMER = {
  from: Number,
  to: (value: number): number => value,
};

/** Where in a syllable a segment sits. */
export const syllableSlot = {
  coda: "coda",
  nucleus: "nucleus",
  onset: "onset",
} as const;

/** The syllable slots, as the enum column lists them. */
export const syllableSlots = Object.values(syllableSlot);
