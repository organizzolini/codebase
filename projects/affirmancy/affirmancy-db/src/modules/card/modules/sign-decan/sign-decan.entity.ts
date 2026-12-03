import { Entity, JoinColumn, ManyToOne, Unique } from "typeorm";

import { Subject } from "../../../subject/modules/subject/subject.entity";

import type { AstrologyPlanet } from "../../../astrology/modules/astrology-planet/astrology-planet.entity";
import type { AstrologySign } from "../../../astrology/modules/astrology-sign/astrology-sign.entity";
import type { Decan } from "../decan/decan.entity";
import type { Relation } from "typeorm";

/** A sign decan: one third of a zodiac sign, ruled by a planet. A pip card (two to ten) is one. */
@Entity({
  comment:
    "A sign decan subject: a third of a zodiac sign and the planet that rules it",
  name: "sign_decans",
})
@Unique("sign_decan_sign_decan", ["sign", "decan"])
export class SignDecan extends Subject {
  static readonly subjectType = "sign-decan";

  @JoinColumn({ name: "decan_id" })
  @ManyToOne("Decan", { nullable: false, onDelete: "RESTRICT" })
  decan!: Relation<Decan>;

  @JoinColumn({ name: "planet_id" })
  @ManyToOne("AstrologyPlanet", { nullable: false, onDelete: "RESTRICT" })
  planet!: Relation<AstrologyPlanet>;

  @JoinColumn({ name: "sign_id" })
  @ManyToOne("AstrologySign", { nullable: false, onDelete: "RESTRICT" })
  sign!: Relation<AstrologySign>;
}
