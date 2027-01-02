import { Check, Column, Entity, Unique } from "typeorm";

import { EMOJI_CHECK_PATTERN } from "@codebase/persistence";

import { BIGINT_NUMBER_TRANSFORMER } from "../../../../../../../database/database.constants";
import { Subject } from "../../../../subject.entities";

// 🧬 Entities

/**
 * The Solfeggio subjects. Each is a tone of the major scale, so the tone's
 * pitch, interval, ratio, mode and function are columns here, not a table.
 */
@Check(
  "solfeggio_interval_emoji_characters",
  `"interval_emoji" ~ '${EMOJI_CHECK_PATTERN}'`,
)
@Check(
  "solfeggio_ratio_positive",
  '"ratio_numerator" > 0 AND "ratio_denominator" > 0',
)
@Entity({
  comment: "A Solfeggio subject, which is a tone",
  name: "solfeggios",
})
@Unique("solfeggios_natural_key", ["slug"])
export class Solfeggio extends Subject {
  static readonly subjectType = "solfeggio";

  @Column("varchar", {
    comment: "The emoji of the interval above the tonic",
    length: 32,
  })
  intervalEmoji!: string;

  @Column("varchar", {
    comment: "The interval above the tonic (e.g. 'Major 2nd')",
    length: 32,
  })
  intervalName!: string;

  @Column("varchar", {
    comment: "The mode that starts on this tone (e.g. 'Dorian')",
    length: 32,
  })
  modeName!: string;

  @Column("varchar", {
    comment: "The pitch class in the key of C (e.g. 'D')",
    length: 8,
  })
  pitch!: string;

  @Column("bigint", {
    comment: "The denominator of the frequency ratio to the tonic",
    transformer: BIGINT_NUMBER_TRANSFORMER,
  })
  ratioDenominator!: number;

  @Column("bigint", {
    comment: "The numerator of the frequency ratio to the tonic",
    transformer: BIGINT_NUMBER_TRANSFORMER,
  })
  ratioNumerator!: number;

  @Column("varchar", {
    comment: "The tone's function in the scale (e.g. 'Dominant')",
    length: 32,
  })
  tonalFunction!: string;
}
