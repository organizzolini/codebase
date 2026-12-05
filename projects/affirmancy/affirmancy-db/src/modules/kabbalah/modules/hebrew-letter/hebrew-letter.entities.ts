import { Check, Column, Entity, JoinColumn, ManyToOne, Unique } from "typeorm";

import { BIGINT_NUMBER_TRANSFORMER } from "../../../database/modules/number-transformer/bigint-number-transformer.constants";
import { Subject } from "../../../subject/modules/subject/subject.entities";

import type { AstrologyPlanet } from "../../../astrology/modules/celestial-body/modules/astrology-planet/astrology-planet.entities";
import type { AstrologySign } from "../../../astrology/modules/zodiac/modules/astrology-sign/astrology-sign.entities";
import type { Element } from "../../../element/modules/elemental/modules/element/element.entities";
import type { GovernedKind } from "../../kabbalah.types";
import type { HebrewLetterClass } from "../hebrew-letter-class/hebrew-letter-class.entities";
import type { Sefirah } from "../sefirah/sefirah.entities";
import type { Relation } from "typeorm";

/**
 * The Hebrew letter subjects. A letter is one path joining two Sefirot and
 * governs one element (Mother), planet (Double) or sign (Simple). The class and
 * `governs` form one composite foreign key, and the check lets exactly the
 * matching link be set.
 */
@Check(
  "hebrew_letter_governed_link",
  `("governs" = 'element' AND "element_id" IS NOT NULL AND "planet_id" IS NULL AND "sign_id" IS NULL) OR ("governs" = 'planet' AND "planet_id" IS NOT NULL AND "element_id" IS NULL AND "sign_id" IS NULL) OR ("governs" = 'sign' AND "sign_id" IS NOT NULL AND "element_id" IS NULL AND "planet_id" IS NULL)`,
)
@Check("hebrew_letter_path_number_range", '"path_number" BETWEEN 11 AND 32')
@Check(
  "hebrew_letter_path_ends_differ",
  '"first_sefirah_id" <> "second_sefirah_id"',
)
@Entity({
  comment: "A Hebrew letter subject, one path of the Tree",
  name: "hebrew_letters",
})
@Unique("hebrew_letter_path_ends", ["firstSefirah", "secondSefirah"])
export class HebrewLetter extends Subject {
  static readonly subjectType = "hebrew-letter";

  @JoinColumn({ name: "element_id" })
  @ManyToOne("Element", { nullable: true, onDelete: "RESTRICT" })
  element!: null | Relation<Element>;

  @JoinColumn({ name: "first_sefirah_id" })
  @ManyToOne("Sefirah", { nullable: false, onDelete: "RESTRICT" })
  firstSefirah!: Relation<Sefirah>;

  @Column("varchar", {
    comment:
      "What the letter governs, copied from its class by the composite key",
    length: 16,
  })
  governs!: GovernedKind;

  @JoinColumn([
    { name: "class_id", referencedColumnName: "id" },
    { name: "governs", referencedColumnName: "governs" },
  ])
  @ManyToOne("HebrewLetterClass", { nullable: false, onDelete: "RESTRICT" })
  letterClass!: Relation<HebrewLetterClass>;

  @Column("bigint", {
    comment: "The number of the letter's path on the Tree of Life, 11 to 32",
    transformer: BIGINT_NUMBER_TRANSFORMER,
    unique: true,
  })
  pathNumber!: number;

  @JoinColumn({ name: "planet_id" })
  @ManyToOne("AstrologyPlanet", { nullable: true, onDelete: "RESTRICT" })
  planet!: null | Relation<AstrologyPlanet>;

  @JoinColumn({ name: "second_sefirah_id" })
  @ManyToOne("Sefirah", { nullable: false, onDelete: "RESTRICT" })
  secondSefirah!: Relation<Sefirah>;

  @JoinColumn({ name: "sign_id" })
  @ManyToOne("AstrologySign", { nullable: true, onDelete: "RESTRICT" })
  sign!: null | Relation<AstrologySign>;
}
