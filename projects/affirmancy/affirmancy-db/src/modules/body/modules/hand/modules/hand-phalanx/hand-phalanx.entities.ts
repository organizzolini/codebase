import { Check, Column, Entity, JoinColumn, ManyToOne, Unique } from "typeorm";

import { BIGINT_NUMBER_TRANSFORMER } from "../../../../../database/modules/number-transformer/bigint-number-transformer.constants";
import { Subject } from "../../../../../subject/modules/subject/subject.entities";

import type { AstrologyPlanet } from "../../../../../astrology/modules/celestial-body/modules/astrology-planet/astrology-planet.entities";
import type { AstrologySign } from "../../../../../astrology/modules/zodiac/modules/astrology-sign/astrology-sign.entities";
import type { HandFinger } from "../hand-finger/hand-finger.entities";
import type { Relation } from "typeorm";

/**
 * The hand phalanx subjects: a finger and a position from 1 to 3, counted from
 * the fingertip. The thumb has three, its third over the first metacarpal. The
 * planet is the finger's traditional ruler; the sign is a modern
 * correspondence, and the thumb has none.
 */
@Check("hand_phalanx_position_range", '"position" BETWEEN 1 AND 3')
@Entity({
  comment: "A hand phalanx subject",
  name: "hand_phalanxes",
})
@Unique("hand_phalanx_finger_position", ["finger", "position"])
export class HandPhalanx extends Subject {
  static readonly subjectType = "hand-phalanx";

  @JoinColumn({ name: "finger_id" })
  @ManyToOne("HandFinger", { nullable: false, onDelete: "RESTRICT" })
  finger!: Relation<HandFinger>;

  @JoinColumn({ name: "planet_id" })
  @ManyToOne("AstrologyPlanet", { nullable: false, onDelete: "RESTRICT" })
  planet!: Relation<AstrologyPlanet>;

  @Column("bigint", {
    comment:
      "Which phalanx of the finger this is, counted from the tip: 1 (nail), 2, 3 (base)",
    transformer: BIGINT_NUMBER_TRANSFORMER,
  })
  position!: number;

  @JoinColumn({ name: "sign_id" })
  @ManyToOne("AstrologySign", { nullable: true, onDelete: "RESTRICT" })
  sign!: null | Relation<AstrologySign>;
}
