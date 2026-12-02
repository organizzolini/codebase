import { Column, Entity, JoinColumn, ManyToOne, Unique } from "typeorm";

import { SubjectDetail } from "../../../subject/modules/subject-detail/subject-detail.entity";

import type { Virtue } from "../virtue/virtue.entity";
import type { Relation } from "typeorm";

/** The sin subjects, each paired with the one virtue that opposes it. */
@Entity({ comment: "The typed row of a sin subject", name: "sins" })
@Unique("sin_virtue", ["virtue"])
export class Sin extends SubjectDetail {
  @Column("varchar", {
    comment: "The Latin name of the sin (e.g. 'Superbia')",
    length: 64,
  })
  latinName!: string;

  @JoinColumn({ name: "virtue_id" })
  @ManyToOne("Virtue", { nullable: false, onDelete: "RESTRICT" })
  virtue!: Relation<Virtue>;
}
