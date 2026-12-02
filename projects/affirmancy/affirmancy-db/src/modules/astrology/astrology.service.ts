import { Injectable } from "@nestjs/common";

import { Element } from "../element/element.entity";
import { Metal } from "../element/metal.entity";
import { SubjectService } from "../subject/subject.service";
import { linkedRow, requireRow } from "../subject/subject.utilities";

import { AspectClass } from "./aspect-class.entity";
import { ASTROLOGY_ASPECT_SEEDS } from "./astrology-aspect.constants";
import { AstrologyAspect } from "./astrology-aspect.entity";
import { ASTROLOGY_ASTEROID_SEEDS } from "./astrology-asteroid.constants";
import { AstrologyAsteroid } from "./astrology-asteroid.entity";
import { ASTROLOGY_HOUSE_SEEDS } from "./astrology-house.constants";
import { AstrologyHouse } from "./astrology-house.entity";
import { ASTROLOGY_NODE_SEEDS } from "./astrology-node.constants";
import { AstrologyNode } from "./astrology-node.entity";
import { ASTROLOGY_PLANET_SEEDS } from "./astrology-planet.constants";
import { AstrologyPlanet } from "./astrology-planet.entity";
import { ASTROLOGY_SIGN_SEEDS } from "./astrology-sign.constants";
import { AstrologySign } from "./astrology-sign.entity";
import { ASPECT_CLASS_SEEDS } from "./astrology.constants";
import { MODALITY_SEEDS } from "./modality.constants";
import { Modality } from "./modality.entity";
import { POLARITY_SEEDS } from "./polarity.constants";
import { Polarity } from "./polarity.entity";
import { WEEKDAY_SEEDS } from "./weekday.constants";
import { Weekday } from "./weekday.entity";

import type { EntityManager } from "typeorm";

/**
 * Seeds the astrology subjects (signs, planets, nodes, asteroids, aspects,
 * houses), modalities, polarities and weekdays, each with its own typed row.
 * Signs and planets link to elements and metals, so `ElementService.seed` runs
 * first (see "Seeding order" in AGENTS.md); this service reads those rows by
 * name and never imports the element module.
 */
@Injectable()
export class AstrologyService {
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
   * Loads the astrology, modality, polarity and weekday subjects and their
   * typed rows through `entityManager`, which the caller runs in a
   * transaction, after `SubjectService.seed` has loaded the categories and
   * `ElementService.seed` has loaded the elements and metals the signs and
   * planets link to.
   * Idempotent: it adds and updates, and never deletes.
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
