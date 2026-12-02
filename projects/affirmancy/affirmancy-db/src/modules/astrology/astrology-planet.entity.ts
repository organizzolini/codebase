import { Entity, JoinColumn, ManyToOne } from "typeorm";

import { SubjectDetail } from "../subject/subject-detail.entity";

import type { Metal } from "../element/metal.entity";
import type { Relation } from "typeorm";

/** The planet subjects; the seven classical planets each have a metal. */
@Entity({
  comment: "The typed row of an astrology planet subject",
  name: "astrology_planets",
})
export class AstrologyPlanet extends SubjectDetail {
  @JoinColumn({ name: "metal_id" })
  @ManyToOne("Metal", { nullable: true, onDelete: "RESTRICT" })
  metal!: null | Relation<Metal>;
}
