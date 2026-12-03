import { Check, Column, Entity, JoinColumn, ManyToOne, Unique } from "typeorm";

import { BIGINT_NUMBER_TRANSFORMER } from "../../../database/modules/number-transformer/bigint-number-transformer.constants";
import { Subject } from "../../../subject/modules/subject/subject.entity";

import type { HandFinger } from "../hand-finger/hand-finger.entity";
import type { Relation } from "typeorm";

/**
 * The hand phalanx subjects: a finger plus a position from the fingertip's
 * base, 1 to 3. The thumb has two phalanges and is not seeded.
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

  @Column("bigint", {
    comment:
      "Which phalanx of the finger this is, 1 to 3 (First, Second, Third)",
    transformer: BIGINT_NUMBER_TRANSFORMER,
  })
  position!: number;
}
