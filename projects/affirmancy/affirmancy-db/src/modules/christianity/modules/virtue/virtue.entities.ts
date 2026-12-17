import { Column, Entity } from "typeorm";

import { Subject } from "../../../subject/modules/subject/subject.entities";

// 🧬 Entities

/** The virtue subjects, each the opposite of one sin. */
@Entity({ comment: "A virtue subject", name: "virtues" })
export class Virtue extends Subject {
  static readonly subjectType = "virtue";

  @Column("varchar", {
    comment: "The Latin name of the virtue (e.g. 'Humilitas')",
    length: 64,
  })
  latinName!: string;
}
