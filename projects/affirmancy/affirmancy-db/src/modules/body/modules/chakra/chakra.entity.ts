import { Check, Column, Entity, JoinColumn, ManyToOne } from "typeorm";

import { BIGINT_NUMBER_TRANSFORMER } from "../../../database/modules/number-transformer/bigint-number-transformer.constants";
import { Subject } from "../../../subject/modules/subject/subject.entity";

import type { Element } from "../../../element/modules/elemental/modules/element/element.entity";
import type { Color } from "../../../element/modules/material/modules/color/color.entity";
import type { Solfeggio } from "../../../music/modules/solfeggio/solfeggio.entity";
import type { Relation } from "typeorm";

/** The chakra subjects, each with a color, an element and a Solfeggio tone. */
@Check("chakra_petals_positive", '"petals" > 0')
@Entity({ comment: "A chakra subject", name: "chakras" })
export class Chakra extends Subject {
  static readonly subjectType = "chakra";

  @JoinColumn({ name: "color_id" })
  @ManyToOne("Color", { nullable: false, onDelete: "RESTRICT" })
  color!: Relation<Color>;

  @JoinColumn({ name: "element_id" })
  @ManyToOne("Element", { nullable: false, onDelete: "RESTRICT" })
  element!: Relation<Element>;

  @Column("bigint", {
    comment: "The number of petals of the chakra's lotus",
    transformer: BIGINT_NUMBER_TRANSFORMER,
  })
  petals!: number;

  @JoinColumn({ name: "solfeggio_id" })
  @ManyToOne("Solfeggio", { nullable: false, onDelete: "RESTRICT" })
  solfeggio!: Relation<Solfeggio>;

  @Column("varchar", {
    comment: "The seed syllable (bija), null for the Crown, which has none",
    length: 16,
    nullable: true,
  })
  syllable!: null | string;
}
