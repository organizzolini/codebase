import {
  buildPitchSeed,
  listPianoMidiNoteNumbers,
} from "../../music.utilities";

import type { PitchSeed } from "../../music.types";

/** The 88 piano keys, A0 to C8, ranked in MIDI order. */
export const PITCH_SEEDS: readonly PitchSeed[] = listPianoMidiNoteNumbers().map(
  (midiNoteNumber) => buildPitchSeed(midiNoteNumber),
);
