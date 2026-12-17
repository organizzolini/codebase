import { Entity, JoinColumn, ManyToOne } from "typeorm";

import { Subject } from "../../../../../subject/modules/subject/subject.entities";

import type { AstrologyPlanet } from "../../astrology-planet.entities";
import type { Relation } from "typeorm";

// 🧬 Entities

/** The weekday subjects, each ruled by a classical planet. */
@Entity({ comment: "A weekday subject", name: "weekdays" })
export class Weekday extends Subject {
  static readonly subjectType = "weekday";

  @JoinColumn({ name: "planet_id" })
  @ManyToOne("AstrologyPlanet", { nullable: false, onDelete: "RESTRICT" })
  planet!: Relation<AstrologyPlanet>;
}
