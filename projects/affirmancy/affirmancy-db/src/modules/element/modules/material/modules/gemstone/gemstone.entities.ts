import { Check, Column, Entity, JoinColumn, ManyToOne } from "typeorm";

import { BIGINT_NUMBER_TRANSFORMER } from "../../../../../database/modules/number-transformer/bigint-number-transformer.constants";
import { Subject } from "../../../../../subject/modules/subject/subject.entities";

import type { Color } from "../color/color.entities";
import type { Relation } from "typeorm";

/** The gemstone subjects, each with a color and the month it is born in. */
@Check("gemstone_month_range", `"month" BETWEEN 1 AND 12`)
@Entity({ comment: "A gemstone subject", name: "gemstones" })
export class Gemstone extends Subject {
  static readonly subjectType = "gemstone";

  @JoinColumn({ name: "color_id" })
  @ManyToOne("Color", { nullable: false, onDelete: "RESTRICT" })
  color!: Relation<Color>;

  @Column("bigint", {
    comment: "The birth month, 1 (January) to 12 (December)",
    transformer: BIGINT_NUMBER_TRANSFORMER,
  })
  month!: number;
}
