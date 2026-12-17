import { Column, Entity, JoinColumn, ManyToOne } from "typeorm";

import { Subject } from "../../../subject/modules/subject/subject.entities";

import type { AngelicChoirSphere } from "../angelic-choir-sphere/angelic-choir-sphere.entities";
import type { Relation } from "typeorm";

// 🧬 Entities

/** The angelic choir subjects, each in one angelic choir sphere. */
@Entity({
  comment: "An angelic choir subject",
  name: "angelic_choirs",
})
export class AngelicChoir extends Subject {
  static readonly subjectType = "angelic-choir";

  @JoinColumn({ name: "angelic_choir_sphere_id" })
  @ManyToOne("AngelicChoirSphere", { nullable: false, onDelete: "RESTRICT" })
  angelicChoirSphere!: Relation<AngelicChoirSphere>;

  @Column("varchar", {
    comment: "The Latin name of the choir (e.g. 'Seraphini')",
    length: 64,
  })
  latinName!: string;
}
