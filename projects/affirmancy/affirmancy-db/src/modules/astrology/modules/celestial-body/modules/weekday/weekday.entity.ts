import { Entity, JoinColumn, ManyToOne } from "typeorm";

import { Subject } from "../../../../../subject/modules/subject/subject.entity";

import type { AstrologyPlanet } from "../astrology-planet/astrology-planet.entity";
import type { Relation } from "typeorm";

/** The weekday subjects, each ruled by a classical planet. */
@Entity({ comment: "A weekday subject", name: "weekdays" })
export class Weekday extends Subject {
  static readonly subjectType = "weekday";

  @JoinColumn({ name: "planet_id" })
  @ManyToOne("AstrologyPlanet", { nullable: false, onDelete: "RESTRICT" })
  planet!: Relation<AstrologyPlanet>;
}
