import { Entity, JoinColumn, ManyToOne, Unique } from "typeorm";

import { SubjectDetail } from "../../../subject/modules/subject-detail/subject-detail.entity";

import type { AstrologyPlanet } from "../../../astrology/modules/astrology-planet/astrology-planet.entity";
import type { HandFinger } from "../hand-finger/hand-finger.entity";
import type { Relation } from "typeorm";

/**
 * The hand region subjects: five mounts, the Side, the Palm and the Back. A
 * mount links to its finger and to its planet; the Side (the Mount of Luna, the
 * outer edge opposite the thumb) has a planet and no finger; the Palm and the
 * Back have neither.
 */
@Entity({
  comment: "The typed row of a hand region subject",
  name: "hand_regions",
})
@Unique("hand_region_finger", ["finger"])
@Unique("hand_region_planet", ["planet"])
export class HandRegion extends SubjectDetail {
  @JoinColumn({ name: "finger_id" })
  @ManyToOne("HandFinger", { nullable: true, onDelete: "RESTRICT" })
  finger!: null | Relation<HandFinger>;

  @JoinColumn({ name: "planet_id" })
  @ManyToOne("AstrologyPlanet", { nullable: true, onDelete: "RESTRICT" })
  planet!: null | Relation<AstrologyPlanet>;
}
