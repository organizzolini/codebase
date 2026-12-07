import { Entity, JoinColumn, ManyToOne } from "typeorm";

import { Subject } from "../../../../../subject/modules/subject/subject.entities";

import type { KabbalahWorld } from "../../../../../kabbalah/modules/kabbalah-world/kabbalah-world.entities";
import type { Direction } from "../../../cycle/modules/direction/direction.entities";
import type { Season } from "../../../cycle/modules/season/season.entities";
import type { TimeOfDay } from "../../../cycle/modules/time-of-day/time-of-day.entities";
import type { ElementOperator } from "../element-operator/element-operator.entities";
import type { Relation } from "typeorm";

/**
 * The element subjects. The four primary elements link to a season, a time of
 * day, a direction, a world and an operator; a compound element is made of two
 * primaries (see `element_compositions`) and links only to a festival season,
 * if it has one.
 */
@Entity({
  comment: "An element subject",
  name: "elements",
})
export class Element extends Subject {
  static readonly subjectType = "element";

  @JoinColumn({ name: "direction_id" })
  @ManyToOne("Direction", { nullable: true, onDelete: "RESTRICT" })
  direction!: null | Relation<Direction>;

  @JoinColumn({ name: "operator_id" })
  @ManyToOne("ElementOperator", { nullable: true, onDelete: "RESTRICT" })
  operator!: null | Relation<ElementOperator>;

  @JoinColumn({ name: "season_id" })
  @ManyToOne("Season", { nullable: true, onDelete: "RESTRICT" })
  season!: null | Relation<Season>;

  @JoinColumn({ name: "time_of_day_id" })
  @ManyToOne("TimeOfDay", { nullable: true, onDelete: "RESTRICT" })
  timeOfDay!: null | Relation<TimeOfDay>;

  @JoinColumn({ name: "world_id" })
  @ManyToOne("KabbalahWorld", { nullable: true, onDelete: "RESTRICT" })
  world!: null | Relation<KabbalahWorld>;
}
