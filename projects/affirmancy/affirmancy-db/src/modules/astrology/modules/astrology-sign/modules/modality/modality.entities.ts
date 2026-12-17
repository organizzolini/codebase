import { Column, Entity } from "typeorm";

import { Subject } from "../../../../../subject/modules/subject/subject.entities";

// 🧬 Entities

/** The modality subjects, each with its alchemical element. */
@Entity({ comment: "A modality subject", name: "modalities" })
export class Modality extends Subject {
  static readonly subjectType = "modality";

  @Column("varchar", {
    comment: "The alchemical element of the modality (e.g. 'Sulfur')",
    length: 32,
  })
  chemical!: string;
}
