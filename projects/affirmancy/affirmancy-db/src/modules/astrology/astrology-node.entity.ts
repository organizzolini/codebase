import { Entity } from "typeorm";

import { SubjectDetail } from "../subject/subject-detail.entity";

/** The node subjects. */
@Entity({
  comment: "The typed row of an astrology node subject",
  name: "astrology_nodes",
})
export class AstrologyNode extends SubjectDetail {}
