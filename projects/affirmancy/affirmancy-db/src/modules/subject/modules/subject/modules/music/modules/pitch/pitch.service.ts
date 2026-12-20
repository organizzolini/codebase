import { Injectable } from "@nestjs/common";

import {
  CONCERT_PITCH_FREQUENCY_HERTZ,
  CONCERT_PITCH_MIDI_NOTE_NUMBER,
  FLAT_NAMES,
  FREQUENCY_DECIMAL_PLACES,
  HIGHEST_MIDI_NOTE_NUMBER,
  INFRASONIC_LIMIT_HERTZ,
  LOWEST_MIDI_NOTE_NUMBER,
  NEGATIVE_OCTAVE_EMOJI,
  OCTAVE_BELOW_ZERO,
  PITCH_CLASS_CLOCK_EMOJI,
  SEMITONES_PER_OCTAVE,
  SHARP_NAMES,
} from "../../music.constants";

import type { PitchSeed } from "../../music.types";

/** Builds the 128 MIDI pitches, C-1 to G9, their frequencies and their notes. */
@Injectable()
export class PitchService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** One sentence on what the pitch is, with a standard role where it has one. */
  private describePitch({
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
      [
        108,
        "C8, the highest key of a standard piano and the top of the piccolo",
      ],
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

  // 🌎 Public Methods

  /** Builds the pitch of one MIDI note number, from C-1 (0) to G9 (127). */
  public buildSeed(midiNoteNumber: number): PitchSeed {
    const pitchClass = midiNoteNumber % SEMITONES_PER_OCTAVE;
    const octave = Math.floor(midiNoteNumber / SEMITONES_PER_OCTAVE) - 1;
    const sharpName = `${SHARP_NAMES[pitchClass]}${octave}`;
    const flatName = `${FLAT_NAMES[pitchClass]}${octave}`;
    const hasAccidental = sharpName !== flatName;
    const frequencyHertz = this.computeFrequencyHertz(midiNoteNumber);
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
      note: this.describePitch({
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

  /** The 128 pitches, ranked in MIDI order. */
  public buildSeeds(): readonly PitchSeed[] {
    return this.listMidiNoteNumbers().map((midiNoteNumber) =>
      this.buildSeed(midiNoteNumber),
    );
  }

  /** The 12-tone equal temperament frequency, A4 = 440 hertz, to four decimals. */
  public computeFrequencyHertz(midiNoteNumber: number): number {
    const exactFrequency =
      CONCERT_PITCH_FREQUENCY_HERTZ *
      2 **
        ((midiNoteNumber - CONCERT_PITCH_MIDI_NOTE_NUMBER) /
          SEMITONES_PER_OCTAVE);

    return Number(exactFrequency.toFixed(FREQUENCY_DECIMAL_PLACES));
  }

  /** The MIDI note numbers of every pitch, C-1 to G9. */
  public listMidiNoteNumbers(): number[] {
    return Array.from(
      { length: HIGHEST_MIDI_NOTE_NUMBER - LOWEST_MIDI_NOTE_NUMBER + 1 },
      (_unused, offset) => LOWEST_MIDI_NOTE_NUMBER + offset,
    );
  }
}
