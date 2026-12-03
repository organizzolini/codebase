import { Entity, JoinColumn, ManyToOne, Unique } from "typeorm";

import { PostgresqlUpdatableEntity } from "@codebase/persistence";

import type { Solfeggio } from "../../../kabbalah/modules/solfeggio/solfeggio.entity";
import type { GuidonianHandPosition } from "../guidonian-hand-position/guidonian-hand-position.entity";
import type { Hexachord } from "../hexachord/hexachord.entity";
import type { Relation } from "typeorm";

/**
 * The syllable a Guidonian hand position takes in one hexachord. Guido's `ut`
 * is today's Do, so it links to the Do solfeggio; Ti is never used. Derived
 * from the hexachord definitions, never typed by hand. Not a subject.
 */
@Entity({
  comment: "The syllable a Guidonian hand position takes in one hexachord",
  name: "guidonian_hand_position_syllables",
})
@Unique("guidonian_hand_position_syllable_position_hexachord", [
  "guidonianHandPosition",
  "hexachord",
])
export class GuidonianHandPositionSyllable extends PostgresqlUpdatableEntity {
  @JoinColumn({ name: "guidonian_hand_position_id" })
  @ManyToOne("GuidonianHandPosition", { nullable: false, onDelete: "CASCADE" })
  guidonianHandPosition!: Relation<GuidonianHandPosition>;

  @JoinColumn({ name: "hexachord_id" })
  @ManyToOne("Hexachord", { nullable: false, onDelete: "RESTRICT" })
  hexachord!: Relation<Hexachord>;

  @JoinColumn({ name: "solfeggio_id" })
  @ManyToOne("Solfeggio", { nullable: false, onDelete: "RESTRICT" })
  solfeggio!: Relation<Solfeggio>;
}
