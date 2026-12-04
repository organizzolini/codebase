import { Entity, JoinColumn, ManyToOne } from "typeorm";

import { Subject } from "../../../../../subject/modules/subject/subject.entities";

import type { Element } from "../../../../../element/modules/elemental/modules/element/element.entities";
import type { AstrologyPlanet } from "../../../celestial-body/modules/astrology-planet/astrology-planet.entities";
import type { Modality } from "../modality/modality.entities";
import type { Polarity } from "../polarity/polarity.entities";
import type { Relation } from "typeorm";

/**
 * The sign subjects, each with its element, modality, polarity and four dignities. A
 * link is null where the sign has none (Ophiuchus has no links).
 */
@Entity({
  comment: "An astrology sign subject",
  name: "astrology_signs",
})
export class AstrologySign extends Subject {
  static readonly subjectType = "astrology-sign";

  @JoinColumn({ name: "detriment_planet_id" })
  @ManyToOne("AstrologyPlanet", { nullable: true, onDelete: "RESTRICT" })
  detrimentPlanet!: null | Relation<AstrologyPlanet>;

  @JoinColumn({ name: "domicile_planet_id" })
  @ManyToOne("AstrologyPlanet", { nullable: true, onDelete: "RESTRICT" })
  domicilePlanet!: null | Relation<AstrologyPlanet>;

  @JoinColumn({ name: "element_id" })
  @ManyToOne("Element", { nullable: true, onDelete: "RESTRICT" })
  element!: null | Relation<Element>;

  @JoinColumn({ name: "exaltation_planet_id" })
  @ManyToOne("AstrologyPlanet", { nullable: true, onDelete: "RESTRICT" })
  exaltationPlanet!: null | Relation<AstrologyPlanet>;

  @JoinColumn({ name: "fall_planet_id" })
  @ManyToOne("AstrologyPlanet", { nullable: true, onDelete: "RESTRICT" })
  fallPlanet!: null | Relation<AstrologyPlanet>;

  @JoinColumn({ name: "modality_id" })
  @ManyToOne("Modality", { nullable: true, onDelete: "RESTRICT" })
  modality!: null | Relation<Modality>;

  @JoinColumn({ name: "polarity_id" })
  @ManyToOne("Polarity", { nullable: true, onDelete: "RESTRICT" })
  polarity!: null | Relation<Polarity>;
}
