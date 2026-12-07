import {
  CONCERT_PITCH_FREQUENCY_HERTZ,
  CONCERT_PITCH_MIDI_NOTE_NUMBER,
  FLAT_NAMES,
  FREQUENCY_DECIMAL_PLACES,
  GAMUT_FIRST_MIDI_NOTE_NUMBER,
  GAMUT_LAST_HEXACHORD_START_MIDI_NOTE_NUMBER,
  HEXACHORD_SYLLABLE_SEMITONES,
  HIGHEST_MIDI_NOTE_NUMBER,
  INFRASONIC_LIMIT_HERTZ,
  LETTER_PITCH_CLASSES,
  LOWEST_MIDI_NOTE_NUMBER,
  NEGATIVE_OCTAVE_EMOJI,
  OCTAVE_BELOW_ZERO,
  PITCH_CLASS_CLOCK_EMOJI,
  SEMITONES_PER_OCTAVE,
  SHARP_NAMES,
} from "./music.constants";

import type { HexachordSyllable, PitchSeed } from "./music.types";

// 🌎 Public Functions

/** Builds the pitch of one MIDI note number, from C-1 (0) to G9 (127). */
export function buildPitchSeed(midiNoteNumber: number): PitchSeed {
  const pitchClass = midiNoteNumber % SEMITONES_PER_OCTAVE;
  const octave = Math.floor(midiNoteNumber / SEMITONES_PER_OCTAVE) - 1;
  const sharpName = `${SHARP_NAMES[pitchClass]}${octave}`;
  const flatName = `${FLAT_NAMES[pitchClass]}${octave}`;
  const hasAccidental = sharpName !== flatName;
  const frequencyHertz = computeFrequencyHertz(midiNoteNumber);
  const letterSlug = sharpName.slice(0, 1).toLowerCase();
  const octaveEmoji =
    octave === OCTAVE_BELOW_ZERO
      ? `${NEGATIVE_OCTAVE_EMOJI}${-octave}️⃣`
      : `${octave}️⃣`;
  const slug =
    octave === OCTAVE_BELOW_ZERO
      ? `${letterSlug}${hasAccidental ? "-sharp" : ""}-minus-${-octave}`
      : hasAccidental
        ? `${letterSlug}-sharp-${octave}`
        : undefined;

  return {
    emoji: `${octaveEmoji}${PITCH_CLASS_CLOCK_EMOJI[pitchClass]}`,
    flatName,
    frequencyHertz,
    letter: sharpName.slice(0, 1),
    midiNoteNumber,
    name: hasAccidental ? `${sharpName}/${flatName}` : sharpName,
    note: describePitch({
      flatName,
      frequencyHertz,
      midiNoteNumber,
      sharpName,
    }),
    octave,
    pitchClass,
    rank: midiNoteNumber - LOWEST_MIDI_NOTE_NUMBER + 1,
    sharpName,
    ...(slug === undefined ? {} : { slug }),
    ...(hasAccidental ? { symbol: "♯" } : {}),
  };
}

/** The 12-tone equal temperament frequency, A4 = 440 hertz, to four decimals. */
export function computeFrequencyHertz(midiNoteNumber: number): number {
  const exactFrequency =
    CONCERT_PITCH_FREQUENCY_HERTZ *
    2 **
      ((midiNoteNumber - CONCERT_PITCH_MIDI_NOTE_NUMBER) /
        SEMITONES_PER_OCTAVE);

  return Number(exactFrequency.toFixed(FREQUENCY_DECIMAL_PLACES));
}

/**
 * Derives the hexachords a pitch sits in across the gamut, and its syllable in each.
 */
export function deriveHexachordSyllables(
  midiNoteNumber: number,
  hexachords: readonly {
    readonly name: string;
    readonly startingLetter: string;
  }[],
): HexachordSyllable[] {
  return hexachords.flatMap(({ name, startingLetter }) => {
    const startingPitchClass = LETTER_PITCH_CLASSES[startingLetter];

    return Array.from(
      {
        length:
          GAMUT_LAST_HEXACHORD_START_MIDI_NOTE_NUMBER -
          GAMUT_FIRST_MIDI_NOTE_NUMBER +
          1,
      },
      (_unused, offset) => GAMUT_FIRST_MIDI_NOTE_NUMBER + offset,
    )
      .filter(
        (startMidiNoteNumber) =>
          startMidiNoteNumber % SEMITONES_PER_OCTAVE === startingPitchClass,
      )
      .flatMap((startMidiNoteNumber) => {
        const solfeggioName = HEXACHORD_SYLLABLE_SEMITONES.get(
          midiNoteNumber - startMidiNoteNumber,
        );

        return solfeggioName === undefined
          ? []
          : [{ hexachordName: name, solfeggioName }];
      });
  });
}

/** The MIDI note numbers of every pitch, C-1 to G9. */
export function listMidiNoteNumbers(): number[] {
  return Array.from(
    { length: HIGHEST_MIDI_NOTE_NUMBER - LOWEST_MIDI_NOTE_NUMBER + 1 },
    (_unused, offset) => LOWEST_MIDI_NOTE_NUMBER + offset,
  );
}

// 🔏 Private Functions

/** One sentence on what the pitch is, with a standard role where it has one. */
function describePitch({
  flatName,
  frequencyHertz,
  midiNoteNumber,
  sharpName,
}: Pick<
  PitchSeed,
  "flatName" | "frequencyHertz" | "midiNoteNumber" | "sharpName"
>): string {
  const specialRoles = new Map([
    [0, "C-1, the lowest MIDI note and the pitch of a 64-foot organ rank"],
    [12, "C0, the pitch of a 32-foot organ rank"],
    [21, "A0, the lowest key of a standard piano"],
    [60, "Middle C, the C nearest the middle of a piano keyboard"],
    [69, "Concert pitch, the orchestral tuning reference"],
    [108, "C8, the highest key of a standard piano and the top of the piccolo"],
    [127, "G9, the highest MIDI note"],
  ]);
  const spelling =
    sharpName === flatName
      ? sharpName
      : `${sharpName}, also spelled ${flatName},`;
  const role =
    specialRoles.get(midiNoteNumber) ??
    `The equal-tempered pitch ${spelling} at MIDI note ${midiNoteNumber}`;
  const infrasonic =
    frequencyHertz < INFRASONIC_LIMIT_HERTZ
      ? ", infrasonic because it sounds below 20 hertz"
      : "";

  return `${role}, tuned to ${frequencyHertz} hertz${infrasonic}.`;
}
