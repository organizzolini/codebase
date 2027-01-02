import { Check, Column, Entity, JoinColumn, ManyToOne, Unique } from "typeorm";

import { BIGINT_NUMBER_TRANSFORMER } from "../../../../../../../database/database.constants";
import { Subject } from "../../../../subject.entities";

import type { HandPhalanx } from "../../../body/modules/hand/modules/hand-phalanx/hand-phalanx.entities";
import type { Pitch } from "../pitch/pitch.entities";
import type { Relation } from "typeorm";

// 🧬 Entities

/**
 * The 20 Guidonian hand positions: a note of the gamut, its place on the left
 * hand and its pitch. The pitch is equal-tempered, not tuned to the modern
 * Solfeggio frequencies.
 */
@Check("guidonian_hand_position_range", '"position" BETWEEN 1 AND 20')
@Check(
  "guidonian_hand_position_alternate_differs",
  '"alternate_pitch_id" IS NULL OR "alternate_pitch_id" <> "pitch_id"',
)
@Entity({
  comment: "A Guidonian hand position subject",
  name: "guidonian_hand_positions",
})
@Unique("guidonian_hand_positions_natural_key", ["slug"])
export class GuidonianHandPosition extends Subject {
  static readonly subjectType = "guidonian-hand-position";

  @JoinColumn({ name: "alternate_pitch_id" })
  @ManyToOne("Pitch", { nullable: true, onDelete: "RESTRICT" })
  alternatePitch!: null | Relation<Pitch>;

  @JoinColumn({ name: "hand_phalanx_id" })
  @ManyToOne("HandPhalanx", { nullable: false, onDelete: "RESTRICT" })
  handPhalanx!: Relation<HandPhalanx>;

  @Column("varchar", {
    comment:
      "The medieval name, letter case marking the register (e.g. 'a la mi re')",
    length: 32,
    name: "note_name",
  })
  noteName!: string;

  @JoinColumn({ name: "pitch_id" })
  @ManyToOne("Pitch", { nullable: false, onDelete: "RESTRICT" })
  pitch!: Relation<Pitch>;

  @Column("bigint", {
    comment: "The traditional order from Gamma ut, 1 to 20",
    transformer: BIGINT_NUMBER_TRANSFORMER,
    unique: true,
  })
  position!: number;
}
