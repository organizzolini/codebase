import { Column, Entity } from "typeorm";

import { SubjectDetail } from "../../../subject/modules/subject-detail/subject-detail.entity";

/** The modality subjects, each with its alchemical element. */
@Entity({ comment: "The typed row of a modality subject", name: "modalities" })
export class Modality extends SubjectDetail {
  @Column("varchar", {
    comment: "The alchemical element of the modality (e.g. 'Sulfur')",
    length: 32,
  })
  chemical!: string;
}
