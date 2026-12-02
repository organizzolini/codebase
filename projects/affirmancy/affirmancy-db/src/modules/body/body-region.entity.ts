import { Entity, JoinColumn, ManyToOne, Unique } from "typeorm";

import { SubjectDetail } from "../subject/modules/subject-detail/subject-detail.entity";

import type { AstrologySign } from "../astrology/modules/astrology-sign/astrology-sign.entity";
import type { Relation } from "typeorm";

/** The body region subjects of the zodiac man, each ruled by one sign. */
@Entity({
  comment: "The typed row of a body region subject",
  name: "body_regions",
})
@Unique("body_region_sign", ["sign"])
export class BodyRegion extends SubjectDetail {
  @JoinColumn({ name: "sign_id" })
  @ManyToOne("AstrologySign", { nullable: false, onDelete: "RESTRICT" })
  sign!: Relation<AstrologySign>;
}
