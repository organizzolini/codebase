import { Entity } from "typeorm";

import { SubjectDetail } from "../subject/subject-detail.entity";

/** The metal subjects; a classical planet links to its metal. */
@Entity({ comment: "The typed row of a metal subject", name: "metals" })
export class Metal extends SubjectDetail {}
