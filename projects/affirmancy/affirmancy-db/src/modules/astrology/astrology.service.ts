import { Injectable } from "@nestjs/common";

import { SubjectService } from "../subject/subject.service";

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
import { differsFrom } from "./astrology.utilities";
import { MODALITY_SEEDS } from "./modality.constants";
import { Modality } from "./modality.entity";
import { POLARITY_SEEDS } from "./polarity.constants";
import { Polarity } from "./polarity.entity";
import { WEEKDAY_SEEDS } from "./weekday.constants";
import { Weekday } from "./weekday.entity";

import type { SubjectDetail } from "../subject/subject-detail.entity";
import type { DetailSeed, PlainCategory } from "./astrology.types";
import type { EntityManager } from "typeorm";

/**
 * Seeds the astrology subjects (signs, planets, nodes, asteroids, aspects,
 * houses), modalities, polarities and weekdays, each with its own typed row.
 */
@Injectable()
export class AstrologyService {
  // 🏗 Dependency Injection

  constructor(private readonly subjectService: SubjectService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Reads the row a nullable link names, or null when the seed has none. */
  private linkedRow<Row>(
    rows: ReadonlyMap<string, Row>,
    name: null | string,
  ): null | Row {
    return name === null ? null : this.requireRow(rows, name);
  }

  /** Reads the row a seed names, throwing when it is missing. */
  private requireRow<Row>(rows: ReadonlyMap<string, Row>, name: string): Row {
    const row = rows.get(name);

    if (row === undefined) {
      throw new Error(`There is no seeded row named ${name}.`);
    }

    return row;
  }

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
      await this.seedDetail(entityManager, {
        entity: AstrologyAspect,
        subject: this.requireRow(subjects, seed.name),
        values: {
          angle: seed.angle,
          aspectClass: this.requireRow(aspectClasses, seed.aspectClass),
          fractionDenominator: seed.fractionDenominator,
          fractionNumerator: seed.fractionNumerator,
        },
      });
    }
  }

  /**
   * Makes `subject` have one `entity` row holding `values`, writing only what
   * differs. Every link of the entity must be in `values`: the existing row is
   * read with its links as ids, so a link left out would be saved as an id.
   */
  private async seedDetail<Detail extends SubjectDetail>(
    entityManager: EntityManager,
    detail: DetailSeed<Detail>,
  ): Promise<Detail> {
    const { entity, subject, values = {} } = detail;
    const repository = entityManager.getRepository<SubjectDetail>(entity);
    const existingRow = await repository.findOne({
      loadRelationIds: true,
      where: { subject: { id: subject.id } },
    });

    if (existingRow instanceof entity && !differsFrom(existingRow, values)) {
      return existingRow;
    }

    const row = existingRow instanceof entity ? existingRow : new entity();

    Object.assign(row, { subject, ...values });
    await repository.save(row);

    return row;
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
        await this.seedDetail(entityManager, {
          entity: Modality,
          subject: this.requireRow(subjects, seed.name),
          values: { chemical: seed.chemical },
        }),
      );
    }

    return modalities;
  }

  /** Seeds a category's subjects, then one plain typed row for each. */
  private async seedPlainCategory<Detail extends SubjectDetail>(
    entityManager: EntityManager,
    category: PlainCategory<Detail>,
  ): Promise<ReadonlyMap<string, Detail>> {
    const subjects = await this.subjectService.seedSubjects(
      entityManager,
      category.slug,
      category.seeds,
    );
    const details = new Map<string, Detail>();

    for (const [name, subject] of subjects) {
      details.set(
        name,
        await this.seedDetail(entityManager, {
          entity: category.entity,
          subject,
        }),
      );
    }

    return details;
  }

  /** Seeds the sign subjects with their modality, polarity and four dignities. */
  private async seedSigns(
    entityManager: EntityManager,
    links: {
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
      await this.seedDetail(entityManager, {
        entity: AstrologySign,
        subject: this.requireRow(subjects, seed.name),
        values: {
          detrimentPlanet: this.linkedRow(links.planets, seed.detrimentPlanet),
          domicilePlanet: this.linkedRow(links.planets, seed.domicilePlanet),
          exaltationPlanet: this.linkedRow(
            links.planets,
            seed.exaltationPlanet,
          ),
          fallPlanet: this.linkedRow(links.planets, seed.fallPlanet),
          modality: this.linkedRow(links.modalities, seed.modality),
          polarity: this.linkedRow(links.polarities, seed.polarity),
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
      await this.seedDetail(entityManager, {
        entity: Weekday,
        subject: this.requireRow(subjects, seed.name),
        values: { planet: this.requireRow(planets, seed.planet) },
      });
    }
  }

  // 🌎 Public Methods

  /**
   * Loads the astrology, modality, polarity and weekday subjects and their
   * typed rows through `entityManager`, which the caller runs in a
   * transaction, after `SubjectService.seed` has loaded the categories.
   * Idempotent: it adds and updates, and never deletes.
   */
  public async seed(entityManager: EntityManager): Promise<void> {
    const aspectClasses = await this.subjectService.seedLookups(
      entityManager,
      AspectClass,
      ASPECT_CLASS_SEEDS,
    );
    const planets = await this.seedPlainCategory(entityManager, {
      entity: AstrologyPlanet,
      seeds: ASTROLOGY_PLANET_SEEDS,
      slug: "astrology-planet",
    });
    const modalities = await this.seedModalities(entityManager);
    const polarities = await this.seedPlainCategory(entityManager, {
      entity: Polarity,
      seeds: POLARITY_SEEDS,
      slug: "polarity",
    });

    await this.seedSigns(entityManager, { modalities, planets, polarities });
    await this.seedPlainCategory(entityManager, {
      entity: AstrologyNode,
      seeds: ASTROLOGY_NODE_SEEDS,
      slug: "astrology-node",
    });
    await this.seedPlainCategory(entityManager, {
      entity: AstrologyAsteroid,
      seeds: ASTROLOGY_ASTEROID_SEEDS,
      slug: "astrology-asteroid",
    });
    await this.seedPlainCategory(entityManager, {
      entity: AstrologyHouse,
      seeds: ASTROLOGY_HOUSE_SEEDS,
      slug: "astrology-house",
    });
    await this.seedAspects(entityManager, aspectClasses);
    await this.seedWeekdays(entityManager, planets);
  }
}
