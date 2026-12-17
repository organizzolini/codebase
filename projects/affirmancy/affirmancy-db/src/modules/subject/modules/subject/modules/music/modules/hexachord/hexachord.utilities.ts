import {
  GAMUT_FIRST_MIDI_NOTE_NUMBER,
  GAMUT_LAST_HEXACHORD_START_MIDI_NOTE_NUMBER,
  HEXACHORD_SYLLABLE_SEMITONES,
  LETTER_PITCH_CLASSES,
  SEMITONES_PER_OCTAVE,
} from "../../music.constants";

import type { HexachordSyllable } from "../../music.types";

// 🌎 Public Functions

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
  return hexachords.flatMap(({ name, startingLetter }) =>
    listStartMidiNoteNumbers(LETTER_PITCH_CLASSES[startingLetter]).flatMap(
      (startMidiNoteNumber) => {
        const solfeggioName = HEXACHORD_SYLLABLE_SEMITONES.get(
          midiNoteNumber - startMidiNoteNumber,
        );

        return solfeggioName === undefined
          ? []
          : [{ hexachordName: name, solfeggioName }];
      },
    ),
  );
}

// 🔏 Private Functions

/** The MIDI note numbers on the gamut where a hexachord on this pitch class can start. */
function listStartMidiNoteNumbers(
  startingPitchClass: number | undefined,
): number[] {
  return Array.from(
    {
      length:
        GAMUT_LAST_HEXACHORD_START_MIDI_NOTE_NUMBER -
        GAMUT_FIRST_MIDI_NOTE_NUMBER +
        1,
    },
    (_unused, offset) => GAMUT_FIRST_MIDI_NOTE_NUMBER + offset,
  ).filter(
    (startMidiNoteNumber) =>
      startMidiNoteNumber % SEMITONES_PER_OCTAVE === startingPitchClass,
  );
}
