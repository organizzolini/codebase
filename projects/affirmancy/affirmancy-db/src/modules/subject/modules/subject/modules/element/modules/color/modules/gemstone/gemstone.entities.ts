import { Check, Column, Entity, JoinColumn, ManyToOne, Unique } from "typeorm";

import { BIGINT_NUMBER_TRANSFORMER } from "../../../../../../../../../database/database.constants";
import { Subject } from "../../../../../../subject.entities";

import type { Color } from "../../color.entities";
import type { Relation } from "typeorm";

// 🧬 Entities

/** The gemstone subjects, each with a color and the month it is born in. */
@Check("gemstone_month_range", `"month" BETWEEN 1 AND 12`)
@Entity({ comment: "A gemstone subject", name: "gemstones" })
@Unique("gemstones_natural_key", ["slug"])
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
