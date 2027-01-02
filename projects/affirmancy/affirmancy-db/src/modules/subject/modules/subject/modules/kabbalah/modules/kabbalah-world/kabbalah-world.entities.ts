import { Entity, Unique } from "typeorm";

import { Subject } from "../../../../subject.entities";

// 🧬 Entities

/** The four Kabbalah worlds; an element links to the world it belongs to. */
@Entity({
  comment: "A Kabbalah world subject",
  name: "kabbalah_worlds",
})
@Unique("kabbalah_worlds_natural_key", ["slug"])
export class KabbalahWorld extends Subject {
  static readonly subjectType = "kabbalah-world";
}
