// 🏷️ Types

import type { SubjectSeed } from "../../../../subject.types";

/** A guidonian hand position, as seeded; `pitch` and `handPhalanx` are names. */
export interface GuidonianHandPositionSeed extends SubjectSeed {
  /** The name of the flat pitch of a b position, else null. */
  readonly alternatePitch: null | string;
  readonly handPhalanx: string;
  /** The medieval name, whose letter case marks the register (e.g. `a la mi re`). */
  readonly noteName: string;
  readonly pitch: string;
  /** The traditional order, from 1 (Gamma ut). */
  readonly position: number;
}

/** A hexachord, as seeded; the traditional name and starting letter are stated. */
export interface HexachordSeed extends SubjectSeed {
  readonly startingLetter: string;
  readonly traditionalName: string;
}

/** A hexachord holding a pitch, and the syllable it takes there. */
export interface HexachordSyllable {
  readonly hexachordName: string;
  readonly solfeggioName: string;
}

/** A pitch, as seeded; each column derives from its MIDI note number. */
export interface PitchSeed extends SubjectSeed {
  readonly flatName: string;
  readonly frequencyHertz: number;
  readonly letter: string;
  readonly midiNoteNumber: number;
  readonly octave: number;
  readonly pitchClass: number;
  readonly sharpName: string;
}
