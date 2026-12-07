import { Entity, JoinColumn, ManyToOne, Unique } from "typeorm";

import { Subject } from "../../../../../subject/modules/subject/subject.entities";

import type { AstrologyPlanet } from "../../../celestial-body/modules/astrology-planet/astrology-planet.entities";
import type { AstrologyDecan } from "../astrology-decan/astrology-decan.entities";
import type { AstrologySign } from "../astrology-sign/astrology-sign.entities";
import type { Relation } from "typeorm";

/** An astrology sign decan: one third of a zodiac sign, ruled by a planet. A pip card (two to ten) is one. */
@Entity({
  comment:
    "An astrology sign decan subject: a third of a zodiac sign and the planet that rules it",
  name: "astrology_sign_decans",
})
@Unique("astrology_sign_decan_sign_astrology_decan", ["sign", "astrologyDecan"])
export class AstrologySignDecan extends Subject {
  static readonly subjectType = "astrology-sign-decan";

  @JoinColumn({ name: "astrology_decan_id" })
  @ManyToOne("AstrologyDecan", { nullable: false, onDelete: "RESTRICT" })
  astrologyDecan!: Relation<AstrologyDecan>;

  @JoinColumn({ name: "planet_id" })
  @ManyToOne("AstrologyPlanet", { nullable: false, onDelete: "RESTRICT" })
  planet!: Relation<AstrologyPlanet>;

  @JoinColumn({ name: "sign_id" })
  @ManyToOne("AstrologySign", { nullable: false, onDelete: "RESTRICT" })
  sign!: Relation<AstrologySign>;
}
