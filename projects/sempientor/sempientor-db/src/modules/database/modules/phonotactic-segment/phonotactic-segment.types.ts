import type { syllableSlot } from "./phonotactic-segment.constants";

// 🏷️ Types

/** Union of syllable slot values. */
export type SyllableSlot = (typeof syllableSlot)[keyof typeof syllableSlot];
