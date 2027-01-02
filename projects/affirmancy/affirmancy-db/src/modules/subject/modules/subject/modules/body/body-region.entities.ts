import { Entity, JoinColumn, ManyToOne, Unique } from "typeorm";

import { Subject } from "../../subject.entities";

import type { AstrologySign } from "../astrology/modules/astrology-sign/astrology-sign.entities";
import type { Relation } from "typeorm";

// 🧬 Entities

/** The body region subjects of the zodiac man, each ruled by one sign. */
@Entity({
  comment: "A body region subject",
  name: "body_regions",
})
@Unique("body_regions_natural_key", ["slug"])
@Unique("body_region_sign", ["sign"])
export class BodyRegion extends Subject {
  static readonly subjectType = "body-region";

  @JoinColumn({ name: "sign_id" })
  @ManyToOne("AstrologySign", { nullable: false, onDelete: "RESTRICT" })
  sign!: Relation<AstrologySign>;
}
