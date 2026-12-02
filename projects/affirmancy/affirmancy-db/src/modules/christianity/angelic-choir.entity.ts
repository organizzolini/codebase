import { Column, Entity, JoinColumn, ManyToOne } from "typeorm";

import { SubjectDetail } from "../subject/subject-detail.entity";

import type { ChoirSphere } from "./choir-sphere.entity";
import type { Relation } from "typeorm";

/** The angelic choir subjects, each in one sphere. */
@Entity({
  comment: "The typed row of an angelic choir subject",
  name: "angelic_choirs",
})
export class AngelicChoir extends SubjectDetail {
  @Column("varchar", {
    comment: "The Latin name of the choir (e.g. 'Seraphini')",
    length: 64,
  })
  latinName!: string;

  @JoinColumn({ name: "sphere_id" })
  @ManyToOne("ChoirSphere", { nullable: false, onDelete: "RESTRICT" })
  sphere!: Relation<ChoirSphere>;
}
