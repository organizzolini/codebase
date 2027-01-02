import { Entity, JoinColumn, ManyToOne, Unique } from "typeorm";

import { Subject } from "../../../../subject.entities";

import type { Metal } from "../../../element/modules/metal/metal.entities";
import type { Relation } from "typeorm";

// 🧬 Entities

/** The planet subjects; the seven classical planets each have a metal. */
@Entity({
  comment: "An astrology planet subject",
  name: "astrology_planets",
})
@Unique("astrology_planets_natural_key", ["slug"])
export class AstrologyPlanet extends Subject {
  static readonly subjectType = "astrology-planet";

  @JoinColumn({ name: "metal_id" })
  @ManyToOne("Metal", { nullable: true, onDelete: "RESTRICT" })
  metal!: null | Relation<Metal>;
}
