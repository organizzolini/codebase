import { Entity } from "typeorm";

import { SubjectDetail } from "../../../subject/modules/subject-detail/subject-detail.entity";

/** The four Kabbalah worlds; an element links to the world it belongs to. */
@Entity({
  comment: "The typed row of a Kabbalah world subject",
  name: "kabbalah_worlds",
})
export class KabbalahWorld extends SubjectDetail {}
