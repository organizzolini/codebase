import { Entity } from "typeorm";

import { SubjectDetail } from "../subject/subject-detail.entity";

/** The color subjects. */
@Entity({ comment: "The typed row of a color subject", name: "colors" })
export class Color extends SubjectDetail {}
