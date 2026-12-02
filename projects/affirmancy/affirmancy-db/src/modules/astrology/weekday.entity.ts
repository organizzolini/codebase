import { Entity, JoinColumn, ManyToOne } from "typeorm";

import { SubjectDetail } from "../subject/subject-detail.entity";

import type { AstrologyPlanet } from "./astrology-planet.entity";
import type { Relation } from "typeorm";

/** The weekday subjects, each ruled by a classical planet. */
@Entity({ comment: "The typed row of a weekday subject", name: "weekdays" })
export class Weekday extends SubjectDetail {
  @JoinColumn({ name: "planet_id" })
  @ManyToOne("AstrologyPlanet", { nullable: false, onDelete: "RESTRICT" })
  planet!: Relation<AstrologyPlanet>;
}
