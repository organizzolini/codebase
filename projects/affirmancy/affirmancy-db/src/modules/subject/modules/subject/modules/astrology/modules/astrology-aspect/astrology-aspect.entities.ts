import { Check, Column, Entity, JoinColumn, ManyToOne, Unique } from "typeorm";

import {
  BIGINT_NUMBER_TRANSFORMER,
  NUMERIC_NUMBER_TRANSFORMER,
} from "../../../../../../../database/database.constants";
import { Subject } from "../../../../subject.entities";

import type { AspectClass } from "./modules/aspect-class/aspect-class.entities";
import type { Relation } from "typeorm";

// 🧬 Entities

/** The aspect subjects, each with its angle and the fraction of a circle it spans. */
@Check("astrology_aspect_angle_range", '"angle" >= 0 AND "angle" < 360')
@Check(
  "astrology_aspect_fraction_positive",
  '"fraction_numerator" > 0 AND "fraction_denominator" > 0',
)
@Entity({
  comment: "An astrology aspect subject",
  name: "astrology_aspects",
})
@Unique("astrology_aspects_natural_key", ["slug"])
export class AstrologyAspect extends Subject {
  static readonly subjectType = "astrology-aspect";

  @Column("numeric", {
    comment: "The angle between the two points, in degrees",
    precision: 6,
    scale: 2,
    transformer: NUMERIC_NUMBER_TRANSFORMER,
  })
  angle!: number;

  @JoinColumn({ name: "aspect_class_id" })
  @ManyToOne("AspectClass", { nullable: false, onDelete: "RESTRICT" })
  aspectClass!: Relation<AspectClass>;

  @Column("bigint", {
    comment: "The denominator of the aspect's fraction of a circle",
    name: "fraction_denominator",
    transformer: BIGINT_NUMBER_TRANSFORMER,
  })
  fractionDenominator!: number;

  @Column("bigint", {
    comment: "The numerator of the aspect's fraction of a circle",
    name: "fraction_numerator",
    transformer: BIGINT_NUMBER_TRANSFORMER,
  })
  fractionNumerator!: number;
}
