import { Entity, JoinColumn, ManyToOne, Unique } from "typeorm";

import { Subject } from "../../../../../../subject.entities";

import type { AstrologyPlanet } from "../../../../../astrology/modules/astrology-planet/astrology-planet.entities";
import type { HandFinger } from "../hand-finger/hand-finger.entities";
import type { Relation } from "typeorm";

// 🧬 Entities

/**
 * The hand region subjects: five mounts, the Side, the Palm and the Back. A
 * mount links to its finger and to its planet; the Side (the Mount of Luna, the
 * outer edge opposite the thumb) has a planet and no finger; the Palm and the
 * Back have neither.
 */
@Entity({
  comment: "A hand region subject",
  name: "hand_regions",
})
@Unique("hand_regions_natural_key", ["slug"])
@Unique("hand_region_finger", ["finger"])
@Unique("hand_region_planet", ["planet"])
export class HandRegion extends Subject {
  static readonly subjectType = "hand-region";

  @JoinColumn({ name: "finger_id" })
  @ManyToOne("HandFinger", { nullable: true, onDelete: "RESTRICT" })
  finger!: null | Relation<HandFinger>;

  @JoinColumn({ name: "planet_id" })
  @ManyToOne("AstrologyPlanet", { nullable: true, onDelete: "RESTRICT" })
  planet!: null | Relation<AstrologyPlanet>;
}
