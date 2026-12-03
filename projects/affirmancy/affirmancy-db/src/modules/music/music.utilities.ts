import {
  CONCERT_PITCH_FREQUENCY_HERTZ,
  CONCERT_PITCH_MIDI_NOTE_NUMBER,
  FLAT_NAMES,
  FREQUENCY_DECIMAL_PLACES,
  GAMUT_FIRST_MIDI_NOTE_NUMBER,
  GAMUT_LAST_HEXACHORD_START_MIDI_NOTE_NUMBER,
  HEXACHORD_SYLLABLE_SEMITONES,
  HIGHEST_MIDI_NOTE_NUMBER,
  LETTER_PITCH_CLASSES,
  LOWEST_MIDI_NOTE_NUMBER,
  PITCH_CLASS_CLOCK_EMOJI,
  SEMITONES_PER_OCTAVE,
  SHARP_NAMES,
} from "./music.constants";

import type { HexachordSyllable, PitchSeed } from "./music.types";

// 🔧 Utilities

/** Builds the pitch of one MIDI note number, from A0 (21) to C8 (108). */
export function buildPitchSeed(midiNoteNumber: number): PitchSeed {
  const pitchClass = midiNoteNumber % SEMITONES_PER_OCTAVE;
  const octave = Math.floor(midiNoteNumber / SEMITONES_PER_OCTAVE) - 1;
  const sharpName = `${SHARP_NAMES[pitchClass]}${octave}`;
  const flatName = `${FLAT_NAMES[pitchClass]}${octave}`;
  const hasAccidental = sharpName !== flatName;
  const frequencyHertz = computeFrequencyHertz(midiNoteNumber);

  return {
    emoji: `${octave}️⃣${PITCH_CLASS_CLOCK_EMOJI[pitchClass]}`,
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
    ...(hasAccidental
      ? {
          slug: `${sharpName.slice(0, 1).toLowerCase()}-sharp-${octave}`,
          symbol: "♯",
        }
      : {}),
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

/** The MIDI note numbers of every piano key, A0 to C8. */
export function listPianoMidiNoteNumbers(): number[] {
  return Array.from(
    { length: HIGHEST_MIDI_NOTE_NUMBER - LOWEST_MIDI_NOTE_NUMBER + 1 },
    (_unused, offset) => LOWEST_MIDI_NOTE_NUMBER + offset,
  );
}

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
    [21, "The lowest key of a standard piano, A0, tuned to 27.5 hertz."],
    [
      60,
      "Middle C, the C nearest the middle of a piano keyboard, tuned to 261.6256 hertz.",
    ],
    [69, "Concert pitch, the orchestral tuning reference at 440 hertz."],
    [108, "The highest key of a standard piano, C8, tuned to 4186.009 hertz."],
  ]);
  const spelling =
    sharpName === flatName
      ? sharpName
      : `${sharpName}, also spelled ${flatName},`;

  return (
    specialRoles.get(midiNoteNumber) ??
    `The equal-tempered pitch ${spelling} at MIDI note ${midiNoteNumber}, tuned to ${frequencyHertz} hertz.`
  );
}
