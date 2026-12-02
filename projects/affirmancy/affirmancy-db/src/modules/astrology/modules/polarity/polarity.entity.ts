import { Entity } from "typeorm";

import { SubjectDetail } from "../../../subject/modules/subject-detail/subject-detail.entity";

/** The polarity subjects, Positive and Negative. */
@Entity({ comment: "The typed row of a polarity subject", name: "polarities" })
export class Polarity extends SubjectDetail {}
