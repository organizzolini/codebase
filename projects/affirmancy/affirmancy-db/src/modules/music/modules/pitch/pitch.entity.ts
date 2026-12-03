import { Check, Column, Entity } from "typeorm";

import { BIGINT_NUMBER_TRANSFORMER } from "../../../database/modules/number-transformer/bigint-number-transformer.constants";
import { NUMERIC_NUMBER_TRANSFORMER } from "../../../database/modules/number-transformer/numeric-number-transformer.constants";
import { Subject } from "../../../subject/modules/subject/subject.entity";

/**
 * The pitch subjects: the 88 piano keys, MIDI note numbers 21 (A0) to 108
 * (C8), in equal temperament with A4 at 440 hertz. A black key is one row with
 * its sharp and flat spellings. The emoji is an octave keycap and a clock face.
 */
@Check("pitch_midi_note_number_range", '"midi_note_number" BETWEEN 21 AND 108')
@Check("pitch_pitch_class_range", '"pitch_class" BETWEEN 0 AND 11')
@Check("pitch_octave_range", '"octave" BETWEEN -1 AND 9')
@Check(
  "pitch_letter_natural",
  `"letter" IN ('A', 'B', 'C', 'D', 'E', 'F', 'G')`,
)
@Check(
  "pitch_midi_note_number_consistent",
  '"midi_note_number" = 12 * ("octave" + 1) + "pitch_class"',
)
@Entity({ comment: "A pitch subject, one piano key", name: "pitches" })
export class Pitch extends Subject {
  static readonly subjectType = "pitch";

  @Column("varchar", {
    comment:
      "The flat spelling with its octave (e.g. 'D♭4'); the sharp one for a natural",
    length: 8,
    name: "flat_name",
  })
  flatName!: string;

  @Column("numeric", {
    comment:
      "The 12-tone equal temperament frequency in hertz, A4 = 440, to four decimals",
    name: "frequency_hertz",
    precision: 10,
    scale: 4,
    transformer: NUMERIC_NUMBER_TRANSFORMER,
  })
  frequencyHertz!: number;

  @Column("varchar", {
    comment:
      "The letter of the natural, or of the natural below a sharp (e.g. 'C')",
    length: 1,
  })
  letter!: string;

  @Column("bigint", {
    comment: "The MIDI note number, 21 (A0) to 108 (C8)",
    name: "midi_note_number",
    transformer: BIGINT_NUMBER_TRANSFORMER,
    unique: true,
  })
  midiNoteNumber!: number;

  @Column("bigint", {
    comment: "The octave in scientific pitch notation, where C4 is middle C",
    transformer: BIGINT_NUMBER_TRANSFORMER,
  })
  octave!: number;

  @Column("bigint", {
    comment: "The pitch class, 0 (C) to 11 (B), the same in every octave",
    name: "pitch_class",
    transformer: BIGINT_NUMBER_TRANSFORMER,
  })
  pitchClass!: number;

  @Column("varchar", {
    comment:
      "The sharp spelling with its octave (e.g. 'C♯4'); the natural one for a natural",
    length: 8,
    name: "sharp_name",
  })
  sharpName!: string;
}
