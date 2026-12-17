import { Entity } from "typeorm";

import { Subject } from "../../../subject/modules/subject/subject.entities";

// 🧬 Entities

/** The four Kabbalah worlds; an element links to the world it belongs to. */
@Entity({
  comment: "A Kabbalah world subject",
  name: "kabbalah_worlds",
})
export class KabbalahWorld extends Subject {
  static readonly subjectType = "kabbalah-world";
}
