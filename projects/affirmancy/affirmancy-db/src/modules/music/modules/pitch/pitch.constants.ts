import { buildPitchSeed, listMidiNoteNumbers } from "../../music.utilities";

import type { PitchSeed } from "../../music.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** The 128 MIDI pitches, C-1 to G9, ranked in MIDI order. */
export const PITCH_SEEDS: readonly PitchSeed[] = listMidiNoteNumbers().map(
  (midiNoteNumber) => buildPitchSeed(midiNoteNumber),
);
