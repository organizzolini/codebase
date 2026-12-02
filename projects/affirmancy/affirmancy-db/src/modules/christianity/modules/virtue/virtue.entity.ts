import { Column, Entity } from "typeorm";

import { SubjectDetail } from "../../../subject/modules/subject-detail/subject-detail.entity";

/** The virtue subjects, each the opposite of one sin. */
@Entity({ comment: "The typed row of a virtue subject", name: "virtues" })
export class Virtue extends SubjectDetail {
  @Column("varchar", {
    comment: "The Latin name of the virtue (e.g. 'Humilitas')",
    length: 64,
  })
  latinName!: string;
}
