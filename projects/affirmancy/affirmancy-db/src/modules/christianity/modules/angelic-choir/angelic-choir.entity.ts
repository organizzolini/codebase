import { Column, Entity, JoinColumn, ManyToOne } from "typeorm";

import { Subject } from "../../../subject/modules/subject/subject.entity";

import type { ChoirSphere } from "../choir-sphere/choir-sphere.entity";
import type { Relation } from "typeorm";

/** The angelic choir subjects, each in one sphere. */
@Entity({
  comment: "An angelic choir subject",
  name: "angelic_choirs",
})
export class AngelicChoir extends Subject {
  static readonly subjectType = "angelic-choir";

  @Column("varchar", {
    comment: "The Latin name of the choir (e.g. 'Seraphini')",
    length: 64,
  })
  latinName!: string;

  @JoinColumn({ name: "sphere_id" })
  @ManyToOne("ChoirSphere", { nullable: false, onDelete: "RESTRICT" })
  sphere!: Relation<ChoirSphere>;
}
