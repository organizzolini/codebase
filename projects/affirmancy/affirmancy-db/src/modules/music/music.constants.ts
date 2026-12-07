// 🔐 Private Constants

// 🔑 Public Constants

/** The lowest MIDI note number, C-1. */
export const LOWEST_MIDI_NOTE_NUMBER = 0;

/** The highest MIDI note number, G9. */
export const HIGHEST_MIDI_NOTE_NUMBER = 127;

/** The frequency in hertz below which a sound is infrasonic. */
export const INFRASONIC_LIMIT_HERTZ = 20;

/** The octave below octave 0, the only negative one. */
export const OCTAVE_BELOW_ZERO = -1;

/** The emoji that marks a negative octave. */
export const NEGATIVE_OCTAVE_EMOJI = "➖";

/** The MIDI note number of A4, the concert pitch. */
export const CONCERT_PITCH_MIDI_NOTE_NUMBER = 69;

/** The frequency of A4 in hertz. */
export const CONCERT_PITCH_FREQUENCY_HERTZ = 440;

/** Semitones in an octave. */
export const SEMITONES_PER_OCTAVE = 12;

/** Decimal places a stored frequency keeps. */
export const FREQUENCY_DECIMAL_PLACES = 4;

/** The sharp spelling of each pitch class, C first. */
export const SHARP_NAMES = [
  "C",
  "C♯",
  "D",
  "D♯",
  "E",
  "F",
  "F♯",
  "G",
  "G♯",
  "A",
  "A♯",
  "B",
] as const;

/** The flat spelling of each pitch class, C first. */
export const FLAT_NAMES = [
  "C",
  "D♭",
  "D",
  "E♭",
  "E",
  "F",
  "G♭",
  "G",
  "A♭",
  "A",
  "B♭",
  "B",
] as const;

/** The pitch class of each natural letter. */
export const LETTER_PITCH_CLASSES: Readonly<Record<string, number>> = {
  A: 9,
  B: 11,
  C: 0,
  D: 2,
  E: 4,
  F: 5,
  G: 7,
};

/** The clock face of each pitch class, C at 12 o'clock. */
export const PITCH_CLASS_CLOCK_EMOJI = [
  "🕛",
  "🕐",
  "🕑",
  "🕒",
  "🕓",
  "🕔",
  "🕕",
  "🕖",
  "🕗",
  "🕘",
  "🕙",
  "🕚",
] as const;

/** Semitones above a hexachord's first note at which each syllable sits. */
export const HEXACHORD_SYLLABLE_SEMITONES: ReadonlyMap<number, string> =
  new Map([
    [0, "Do"],
    [2, "Re"],
    [4, "Mi"],
    [5, "Fa"],
    [7, "Sol"],
    [9, "La"],
  ]);

/** The gamut's first note, Gamma ut (G2), the lowest hexachord start. */
export const GAMUT_FIRST_MIDI_NOTE_NUMBER = 43;

/** The last note a hexachord starts on in the gamut, g (G4). */
export const GAMUT_LAST_HEXACHORD_START_MIDI_NOTE_NUMBER = 67;
