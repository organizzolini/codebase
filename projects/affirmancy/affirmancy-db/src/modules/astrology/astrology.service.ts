import { Injectable } from "@nestjs/common";

import { Element } from "../element/modules/element/element.entity";
import { Metal } from "../element/modules/metal/metal.entity";
import { SubjectService } from "../subject/subject.service";
import { linkedRow, requireRow } from "../subject/subject.utilities";

import { ASPECT_CLASS_SEEDS } from "./astrology.constants";
import { AspectClass } from "./modules/aspect-class/aspect-class.entity";
import { ASTROLOGY_ASPECT_SEEDS } from "./modules/astrology-aspect/astrology-aspect.constants";
import { AstrologyAspect } from "./modules/astrology-aspect/astrology-aspect.entity";
import { ASTROLOGY_ASTEROID_SEEDS } from "./modules/astrology-asteroid/astrology-asteroid.constants";
import { AstrologyAsteroid } from "./modules/astrology-asteroid/astrology-asteroid.entity";
import { ASTROLOGY_HOUSE_SEEDS } from "./modules/astrology-house/astrology-house.constants";
import { AstrologyHouse } from "./modules/astrology-house/astrology-house.entity";
import { ASTROLOGY_NODE_SEEDS } from "./modules/astrology-node/astrology-node.constants";
import { AstrologyNode } from "./modules/astrology-node/astrology-node.entity";
import { ASTROLOGY_PLANET_SEEDS } from "./modules/astrology-planet/astrology-planet.constants";
import { AstrologyPlanet } from "./modules/astrology-planet/astrology-planet.entity";
import { ASTROLOGY_SIGN_SEEDS } from "./modules/astrology-sign/astrology-sign.constants";
import { AstrologySign } from "./modules/astrology-sign/astrology-sign.entity";
import { MODALITY_SEEDS } from "./modules/modality/modality.constants";
import { Modality } from "./modules/modality/modality.entity";
import { POLARITY_SEEDS } from "./modules/polarity/polarity.constants";
import { Polarity } from "./modules/polarity/polarity.entity";
import { WEEKDAY_SEEDS } from "./modules/weekday/weekday.constants";
import { Weekday } from "./modules/weekday/weekday.entity";

import type { SeedingService } from "../database/database.types";
import type { EntityManager } from "typeorm";

/**
 * Seeds the astrology subjects, modalities, polarities and weekdays, each with
 * a typed row. Signs and planets link to elements and metals, so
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
    aspectClasses: ReadonlyMap<string, AspectClass>,
  ): Promise<void> {
    const subjects = await this.subjectService.seedSubjects(
      entityManager,
      "astrology-aspect",
      ASTROLOGY_ASPECT_SEEDS,
    );

    for (const seed of ASTROLOGY_ASPECT_SEEDS) {
      await this.subjectService.seedDetail(entityManager, {
        entity: AstrologyAspect,
        subject: requireRow(subjects, seed.name),
        values: {
          angle: seed.angle,
          aspectClass: requireRow(aspectClasses, seed.aspectClass),
          fractionDenominator: seed.fractionDenominator,
          fractionNumerator: seed.fractionNumerator,
        },
      });
    }
  }

  /** Seeds the modality subjects with their alchemical element. */
  private async seedModalities(
    entityManager: EntityManager,
  ): Promise<ReadonlyMap<string, Modality>> {
    const subjects = await this.subjectService.seedSubjects(
      entityManager,
      "modality",
      MODALITY_SEEDS,
    );
    const modalities = new Map<string, Modality>();

    for (const seed of MODALITY_SEEDS) {
      modalities.set(
        seed.name,
        await this.subjectService.seedDetail(entityManager, {
          entity: Modality,
          subject: requireRow(subjects, seed.name),
          values: { chemical: seed.chemical },
        }),
      );
    }

    return modalities;
  }

  /** Seeds the planet subjects with their metal, where they have one. */
  private async seedPlanets(
    entityManager: EntityManager,
    metals: ReadonlyMap<string, Metal>,
  ): Promise<ReadonlyMap<string, AstrologyPlanet>> {
    const subjects = await this.subjectService.seedSubjects(
      entityManager,
      "astrology-planet",
      ASTROLOGY_PLANET_SEEDS,
    );
    const planets = new Map<string, AstrologyPlanet>();

    for (const seed of ASTROLOGY_PLANET_SEEDS) {
      planets.set(
        seed.name,
        await this.subjectService.seedDetail(entityManager, {
          entity: AstrologyPlanet,
          subject: requireRow(subjects, seed.name),
          values: { metal: linkedRow(metals, seed.metal) },
        }),
      );
    }

    return planets;
  }

  /** Seeds the sign subjects with their element, modality, polarity and four dignities. */
  private async seedSigns(
    entityManager: EntityManager,
    links: {
      readonly elements: ReadonlyMap<string, Element>;
      readonly modalities: ReadonlyMap<string, Modality>;
      readonly planets: ReadonlyMap<string, AstrologyPlanet>;
      readonly polarities: ReadonlyMap<string, Polarity>;
    },
  ): Promise<void> {
    const subjects = await this.subjectService.seedSubjects(
      entityManager,
      "astrology-sign",
      ASTROLOGY_SIGN_SEEDS,
    );

    for (const seed of ASTROLOGY_SIGN_SEEDS) {
      await this.subjectService.seedDetail(entityManager, {
        entity: AstrologySign,
        subject: requireRow(subjects, seed.name),
        values: {
          detrimentPlanet: linkedRow(links.planets, seed.detrimentPlanet),
          domicilePlanet: linkedRow(links.planets, seed.domicilePlanet),
          element: linkedRow(links.elements, seed.element),
          exaltationPlanet: linkedRow(links.planets, seed.exaltationPlanet),
          fallPlanet: linkedRow(links.planets, seed.fallPlanet),
          modality: linkedRow(links.modalities, seed.modality),
          polarity: linkedRow(links.polarities, seed.polarity),
        },
      });
    }
  }

  /** Seeds the weekday subjects with the planet that rules each. */
  private async seedWeekdays(
    entityManager: EntityManager,
    planets: ReadonlyMap<string, AstrologyPlanet>,
  ): Promise<void> {
    const subjects = await this.subjectService.seedSubjects(
      entityManager,
      "weekday",
      WEEKDAY_SEEDS,
    );

    for (const seed of WEEKDAY_SEEDS) {
      await this.subjectService.seedDetail(entityManager, {
        entity: Weekday,
        subject: requireRow(subjects, seed.name),
        values: { planet: requireRow(planets, seed.planet) },
      });
    }
  }

  // 🌎 Public Methods

  /**
   * Loads these subjects and typed rows in the caller's transaction, after the
   * categories, elements and metals. Idempotent; never deletes.
   */
  public async seed(entityManager: EntityManager): Promise<void> {
    const aspectClasses = await this.subjectService.seedLookups(
      entityManager,
      AspectClass,
      ASPECT_CLASS_SEEDS,
    );
    const elements = await this.subjectService.loadDetails(
      entityManager,
      Element,
    );
    const metals = await this.subjectService.loadDetails(entityManager, Metal);
    const planets = await this.seedPlanets(entityManager, metals);
    const modalities = await this.seedModalities(entityManager);
    const polarities = await this.subjectService.seedPlainCategory(
      entityManager,
      {
        entity: Polarity,
        seeds: POLARITY_SEEDS,
        slug: "polarity",
      },
    );

    await this.seedSigns(entityManager, {
      elements,
      modalities,
      planets,
      polarities,
    });
    await this.subjectService.seedPlainCategory(entityManager, {
      entity: AstrologyNode,
      seeds: ASTROLOGY_NODE_SEEDS,
      slug: "astrology-node",
    });
    await this.subjectService.seedPlainCategory(entityManager, {
      entity: AstrologyAsteroid,
      seeds: ASTROLOGY_ASTEROID_SEEDS,
      slug: "astrology-asteroid",
    });
    await this.subjectService.seedPlainCategory(entityManager, {
      entity: AstrologyHouse,
      seeds: ASTROLOGY_HOUSE_SEEDS,
      slug: "astrology-house",
    });
    await this.seedAspects(entityManager, aspectClasses);
    await this.seedWeekdays(entityManager, planets);
  }
}
