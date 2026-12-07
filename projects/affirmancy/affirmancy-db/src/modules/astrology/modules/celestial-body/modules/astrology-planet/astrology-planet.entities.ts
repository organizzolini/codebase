import { Entity, JoinColumn, ManyToOne } from "typeorm";

import { Subject } from "../../../../../subject/modules/subject/subject.entities";

import type { Metal } from "../../../../../element/modules/material/modules/metal/metal.entities";
import type { Relation } from "typeorm";

/** The planet subjects; the seven classical planets each have a metal. */
@Entity({
  comment: "An astrology planet subject",
  name: "astrology_planets",
})
export class AstrologyPlanet extends Subject {
  static readonly subjectType = "astrology-planet";

  @JoinColumn({ name: "metal_id" })
  @ManyToOne("Metal", { nullable: true, onDelete: "RESTRICT" })
  metal!: null | Relation<Metal>;
}
