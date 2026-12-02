import { Entity } from "typeorm";

import { SubjectDetail } from "../subject/subject-detail.entity";

/** The number subjects (one to thirty-two). Named for its subject, not the global `Number`. */
@Entity({ comment: "The typed row of a number subject", name: "numbers" })
export class NumberSubject extends SubjectDetail {}
