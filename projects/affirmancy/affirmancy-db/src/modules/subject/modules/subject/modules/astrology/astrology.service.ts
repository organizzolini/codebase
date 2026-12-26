import { Injectable } from "@nestjs/common";

import { SubjectService } from "../../../../subject.service";
import { Element } from "../element/modules/element/element.entities";
import { Metal } from "../element/modules/metal/metal.entities";

import { ASPECT_CLASS_SEEDS } from "./astrology.constants";
import { ASTROLOGY_ASPECT_SEEDS } from "./modules/astrology-aspect/astrology-aspect.constants";
import { AstrologyAspect } from "./modules/astrology-aspect/astrology-aspect.entities";
import { AspectClass } from "./modules/astrology-aspect/modules/aspect-class/aspect-class.entities";
import { ASTROLOGY_ASTEROID_SEEDS } from "./modules/astrology-asteroid/astrology-asteroid.constants";
import { AstrologyAsteroid } from "./modules/astrology-asteroid/astrology-asteroid.entities";
import { ASTROLOGY_HOUSE_SEEDS } from "./modules/astrology-house/astrology-house.constants";
import { AstrologyHouse } from "./modules/astrology-house/astrology-house.entities";
import { ASTROLOGY_NODE_SEEDS } from "./modules/astrology-node/astrology-node.constants";
import { AstrologyNode } from "./modules/astrology-node/astrology-node.entities";
import { ASTROLOGY_PLANET_SEEDS } from "./modules/astrology-planet/astrology-planet.constants";
import { AstrologyPlanet } from "./modules/astrology-planet/astrology-planet.entities";
import { WEEKDAY_SEEDS } from "./modules/astrology-planet/modules/weekday/weekday.constants";
import { Weekday } from "./modules/astrology-planet/modules/weekday/weekday.entities";
import { ASTROLOGY_SIGN_SEEDS } from "./modules/astrology-sign/astrology-sign.constants";
import { AstrologySign } from "./modules/astrology-sign/astrology-sign.entities";
import { ASTROLOGY_DECAN_SEEDS } from "./modules/astrology-sign/modules/astrology-sign-decan/astrology-decan.constants";
import { AstrologyDecan } from "./modules/astrology-sign/modules/astrology-sign-decan/astrology-decan.entities";
import { ASTROLOGY_SIGN_DECAN_SEEDS } from "./modules/astrology-sign/modules/astrology-sign-decan/astrology-sign-decan.constants";
import { AstrologySignDecan } from "./modules/astrology-sign/modules/astrology-sign-decan/astrology-sign-decan.entities";
import { MODALITY_SEEDS } from "./modules/astrology-sign/modules/modality/modality.constants";
import { Modality } from "./modules/astrology-sign/modules/modality/modality.entities";
import { POLARITY_SEEDS } from "./modules/astrology-sign/modules/polarity/polarity.constants";
import { Polarity } from "./modules/astrology-sign/modules/polarity/polarity.entities";

import type { SeedingService } from "../../../../../database/database.types";
import type { EntityManager } from "typeorm";

/**
 * Seeds the astrology subjects, decans, sign decans, modalities, polarities
 * and weekdays, each its own table. Signs and planets link to elements and metals, so
 * `ElementService.seed` runs first (see "Seeding order" in AGENTS.md); rows are
 * read by name, never by importing the element module.
 */
@Injectable()
export class AstrologyService implements SeedingService {
  // 🏗 Dependency Injection

  constructor(private readonly subjectService: SubjectService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Seeds the aspect subjects with their angle, fraction and class. */
  private async seedAspects(
    entityManager: EntityManager,
    links: { readonly aspectClasses: ReadonlyMap<string, AspectClass> },
  ): Promise<ReadonlyMap<string, AstrologyAspect>> {
    return this.subjectService.seedSubjects(
      entityManager,
      {
        columnsOf: (seed) => ({
          angle: seed.angle,
          aspectClass: this.subjectService.requireRow(
            links.aspectClasses,
            seed.aspectClass,
          ),
          fractionDenominator: seed.fractionDenominator,
          fractionNumerator: seed.fractionNumerator,
        }),
        entity: AstrologyAspect,
      },
      ASTROLOGY_ASPECT_SEEDS,
    );
  }

  /** Seeds the nodes, asteroids and houses, then the aspects. */
  private async seedChart(
    entityManager: EntityManager,
    links: { readonly aspectClasses: ReadonlyMap<string, AspectClass> },
  ): Promise<void> {
    await this.subjectService.seedSubjects(
      entityManager,
      { entity: AstrologyNode },
      ASTROLOGY_NODE_SEEDS,
    );
    await this.subjectService.seedSubjects(
      entityManager,
      { entity: AstrologyAsteroid },
      ASTROLOGY_ASTEROID_SEEDS,
    );
    await this.subjectService.seedSubjects(
      entityManager,
      { entity: AstrologyHouse },
      ASTROLOGY_HOUSE_SEEDS,
    );
    await this.seedAspects(entityManager, links);
  }

  /** Seeds the modality subjects with their alchemical element. */
  private async seedModalities(
    entityManager: EntityManager,
  ): Promise<ReadonlyMap<string, Modality>> {
    return this.subjectService.seedSubjects(
      entityManager,
      { columnsOf: (seed) => ({ chemical: seed.chemical }), entity: Modality },
      MODALITY_SEEDS,
    );
  }

  /** Seeds the planet subjects with their metal, where they have one. */
  private async seedPlanets(
    entityManager: EntityManager,
    links: { readonly metals: ReadonlyMap<string, Metal> },
  ): Promise<ReadonlyMap<string, AstrologyPlanet>> {
    return this.subjectService.seedSubjects(
      entityManager,
      {
        columnsOf: (seed) => ({
          metal: this.subjectService.linkedRow(links.metals, seed.metal),
        }),
        entity: AstrologyPlanet,
      },
      ASTROLOGY_PLANET_SEEDS,
    );
  }

  /** Seeds the three decans, then the 36 sign decans with their decan, sign and ruling planet. */
  private async seedSignDecans(
    entityManager: EntityManager,
    links: {
      readonly planets: ReadonlyMap<string, AstrologyPlanet>;
      readonly signs: ReadonlyMap<string, AstrologySign>;
    },
  ): Promise<ReadonlyMap<string, AstrologySignDecan>> {
    const decans = await this.subjectService.seedSubjects(
      entityManager,
      { entity: AstrologyDecan },
      ASTROLOGY_DECAN_SEEDS,
    );

    return this.subjectService.seedSubjects(
      entityManager,
      {
        columnsOf: (seed) => ({
          astrologyDecan: this.subjectService.requireRow(
            decans,
            seed.astrologyDecan,
          ),
          planet: this.subjectService.requireRow(links.planets, seed.planet),
          sign: this.subjectService.requireRow(links.signs, seed.sign),
        }),
        entity: AstrologySignDecan,
      },
      ASTROLOGY_SIGN_DECAN_SEEDS,
    );
  }

  /** Seeds the polarities, then the sign subjects with their element, modality, polarity and four dignities. */
  private async seedSigns(
    entityManager: EntityManager,
    links: {
      readonly elements: ReadonlyMap<string, Element>;
      readonly modalities: ReadonlyMap<string, Modality>;
      readonly planets: ReadonlyMap<string, AstrologyPlanet>;
    },
  ): Promise<ReadonlyMap<string, AstrologySign>> {
    const polarities = await this.subjectService.seedSubjects(
      entityManager,
      { entity: Polarity },
      POLARITY_SEEDS,
    );

    return this.subjectService.seedSubjects(
      entityManager,
      {
        columnsOf: (seed) => ({
          detrimentPlanet: this.subjectService.linkedRow(
            links.planets,
            seed.detrimentPlanet,
          ),
          domicilePlanet: this.subjectService.linkedRow(
            links.planets,
            seed.domicilePlanet,
          ),
          element: this.subjectService.linkedRow(links.elements, seed.element),
          exaltationPlanet: this.subjectService.linkedRow(
            links.planets,
            seed.exaltationPlanet,
          ),
          fallPlanet: this.subjectService.linkedRow(
            links.planets,
            seed.fallPlanet,
          ),
          modality: this.subjectService.linkedRow(
            links.modalities,
            seed.modality,
          ),
          polarity: this.subjectService.linkedRow(polarities, seed.polarity),
        }),
        entity: AstrologySign,
      },
      ASTROLOGY_SIGN_SEEDS,
    );
  }

  /** Seeds the weekday subjects with the planet that rules each. */
  private async seedWeekdays(
    entityManager: EntityManager,
    links: { readonly planets: ReadonlyMap<string, AstrologyPlanet> },
  ): Promise<ReadonlyMap<string, Weekday>> {
    return this.subjectService.seedSubjects(
      entityManager,
      {
        columnsOf: (seed) => ({
          planet: this.subjectService.requireRow(links.planets, seed.planet),
        }),
        entity: Weekday,
      },
      WEEKDAY_SEEDS,
    );
  }

  // 🌎 Public Methods

  /**
   * Loads these subjects in the caller's transaction, after the elements and
   * metals. Idempotent; never deletes.
   */
  public async seed(entityManager: EntityManager): Promise<void> {
    const aspectClasses = await this.subjectService.seedLookups(
      entityManager,
      AspectClass,
      ASPECT_CLASS_SEEDS,
    );
    const elements = await this.subjectService.loadSubjects(
      entityManager,
      Element,
    );
    const metals = await this.subjectService.loadSubjects(entityManager, Metal);
    const planets = await this.seedPlanets(entityManager, { metals });
    const modalities = await this.seedModalities(entityManager);
    const signs = await this.seedSigns(entityManager, {
      elements,
      modalities,
      planets,
    });

    await this.seedSignDecans(entityManager, { planets, signs });
    await this.seedChart(entityManager, { aspectClasses });
    await this.seedWeekdays(entityManager, { planets });
  }
}
