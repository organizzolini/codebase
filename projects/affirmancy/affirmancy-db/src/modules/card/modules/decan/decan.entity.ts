import { Check, Column, Entity, JoinColumn, ManyToOne, Unique } from "typeorm";

import { BIGINT_NUMBER_TRANSFORMER } from "../../../database/modules/number-transformer/bigint-number-transformer.constants";
import { LookupBase } from "../../../subject/modules/lookup-base/lookup-base.entity";

import type { AstrologyPlanet } from "../../../astrology/modules/astrology-planet/astrology-planet.entity";
import type { AstrologySign } from "../../../astrology/modules/astrology-sign/astrology-sign.entity";
import type { Relation } from "typeorm";

/** A decan: a third of a sign, ruled by a planet. A pip card (two to ten) is one decan. */
@Check("decan_position_range", '"position" BETWEEN 1 AND 3')
@Entity({
  comment: "A decan: a third of a zodiac sign and the planet that rules it",
  name: "decans",
})
@Unique("decan_sign_position", ["sign", "position"])
export class Decan extends LookupBase {
  @JoinColumn({ name: "planet_id" })
  @ManyToOne("AstrologyPlanet", { nullable: false, onDelete: "RESTRICT" })
  planet!: Relation<AstrologyPlanet>;

  @Column("bigint", {
    comment: "Which third of the sign the decan is, 1 to 3",
    transformer: BIGINT_NUMBER_TRANSFORMER,
  })
  position!: number;

  @JoinColumn({ name: "sign_id" })
  @ManyToOne("AstrologySign", { nullable: false, onDelete: "RESTRICT" })
  sign!: Relation<AstrologySign>;
}
