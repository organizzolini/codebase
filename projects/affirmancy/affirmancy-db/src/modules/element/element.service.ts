import { Injectable } from "@nestjs/common";

import { SubjectService } from "../subject/subject.service";
import {
  differsFrom,
  linkedRow,
  requireRow,
} from "../subject/subject.utilities";

import { ELEMENT_COMPOSITION_SEEDS, ELEMENT_SEEDS } from "./element.constants";
import { COLOR_SEEDS } from "./modules/color/color.constants";
import { Color } from "./modules/color/color.entity";
import { Direction } from "./modules/direction/direction.entity";
import { ElementComposition } from "./modules/element-composition/element-composition.entity";
import { ElementOperator } from "./modules/element-operator/element-operator.entity";
import {
  DIRECTION_SEEDS,
  ELEMENT_OPERATOR_SEEDS,
  SEASON_SEEDS,
  TIME_OF_DAY_SEEDS,
} from "./modules/element/element-lookup.constants";
import { Element } from "./modules/element/element.entity";
import { GEMSTONE_SEEDS } from "./modules/gemstone/gemstone.constants";
import { Gemstone } from "./modules/gemstone/gemstone.entity";
import { KABBALAH_WORLD_SEEDS } from "./modules/kabbalah-world/kabbalah-world.constants";
import { KabbalahWorld } from "./modules/kabbalah-world/kabbalah-world.entity";
import { METAL_SEEDS } from "./modules/metal/metal.constants";
import { Metal } from "./modules/metal/metal.entity";
import { NumberSubject } from "./modules/number-subject/number-subject.entity";
import { NUMBER_SEEDS } from "./modules/number-subject/number.constants";
import { Season } from "./modules/season/season.entity";
import { TimeOfDay } from "./modules/time-of-day/time-of-day.entity";

import type { SeedingService } from "../database/database.types";
import type { EntityManager } from "typeorm";

/**
 * Seeds the element, color, metal, gemstone, number and Kabbalah world
 * subjects with their lookups (season, time of day, direction, element
 * operator). It runs before `AstrologyService.seed`, whose signs and planets
 * link to the elements and metals seeded here.
 */
@Injectable()
export class ElementService implements SeedingService {
  // 🏗 Dependency Injection

  constructor(private readonly subjectService: SubjectService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Seeds the compound elements' makeup: two primary elements and an operator each. */
  private async seedCompositions(
    entityManager: EntityManager,
    links: {
      readonly elements: ReadonlyMap<string, Element>;
      readonly operators: ReadonlyMap<string, ElementOperator>;
    },
  ): Promise<void> {
    const repository = entityManager.getRepository(ElementComposition);

    for (const seed of ELEMENT_COMPOSITION_SEEDS) {
      const element = requireRow(links.elements, seed.element);
      const values = {
        firstElement: requireRow(links.elements, seed.firstElement),
        operator: requireRow(links.operators, seed.operator),
        secondElement: requireRow(links.elements, seed.secondElement),
      };
      const existingRow = await repository.findOne({
        loadRelationIds: true,
        where: { element: { id: element.id } },
      });

      if (existingRow !== null && !differsFrom(existingRow, values)) {
        continue;
      }

      const row = existingRow ?? new ElementComposition();

      Object.assign(row, { element, ...values });
      await repository.save(row);
    }
  }

  /** Seeds the element subjects with their season, time of day, direction, world and operator. */
  private async seedElements(
    entityManager: EntityManager,
    links: {
      readonly directions: ReadonlyMap<string, Direction>;
      readonly operators: ReadonlyMap<string, ElementOperator>;
      readonly seasons: ReadonlyMap<string, Season>;
      readonly timesOfDay: ReadonlyMap<string, TimeOfDay>;
      readonly worlds: ReadonlyMap<string, KabbalahWorld>;
    },
  ): Promise<ReadonlyMap<string, Element>> {
    const subjects = await this.subjectService.seedSubjects(
      entityManager,
      "element",
      ELEMENT_SEEDS,
    );
    const elements = new Map<string, Element>();

    for (const seed of ELEMENT_SEEDS) {
      elements.set(
        seed.name,
        await this.subjectService.seedDetail(entityManager, {
          entity: Element,
          subject: requireRow(subjects, seed.name),
          values: {
            direction: linkedRow(links.directions, seed.direction),
            operator: linkedRow(links.operators, seed.operator),
            season: linkedRow(links.seasons, seed.season),
            timeOfDay: linkedRow(links.timesOfDay, seed.timeOfDay),
            world: linkedRow(links.worlds, seed.world),
          },
        }),
      );
    }

    return elements;
  }

  /** Seeds the gemstone subjects with their color and birth month. */
  private async seedGemstones(
    entityManager: EntityManager,
    colors: ReadonlyMap<string, Color>,
  ): Promise<void> {
    const subjects = await this.subjectService.seedSubjects(
      entityManager,
      "gemstone",
      GEMSTONE_SEEDS,
    );

    for (const seed of GEMSTONE_SEEDS) {
      await this.subjectService.seedDetail(entityManager, {
        entity: Gemstone,
        subject: requireRow(subjects, seed.name),
        values: { color: requireRow(colors, seed.color), month: seed.month },
      });
    }
  }

  // 🌎 Public Methods

  /**
   * Loads the lookups and element, color, metal, gemstone, number and world
   * subjects in the caller's transaction, after the categories. Idempotent;
   * never deletes.
   */
  public async seed(entityManager: EntityManager): Promise<void> {
    const seasons = await this.subjectService.seedLookups(
      entityManager,
      Season,
      SEASON_SEEDS,
    );
    const timesOfDay = await this.subjectService.seedLookups(
      entityManager,
      TimeOfDay,
      TIME_OF_DAY_SEEDS,
    );
    const directions = await this.subjectService.seedLookups(
      entityManager,
      Direction,
      DIRECTION_SEEDS,
    );
    const operators = await this.subjectService.seedLookups(
      entityManager,
      ElementOperator,
      ELEMENT_OPERATOR_SEEDS,
    );
    const worlds = await this.subjectService.seedPlainCategory(entityManager, {
      entity: KabbalahWorld,
      seeds: KABBALAH_WORLD_SEEDS,
      slug: "kabbalah-world",
    });
    const colors = await this.subjectService.seedPlainCategory(entityManager, {
      entity: Color,
      seeds: COLOR_SEEDS,
      slug: "color",
    });

    await this.subjectService.seedPlainCategory(entityManager, {
      entity: Metal,
      seeds: METAL_SEEDS,
      slug: "metal",
    });
    await this.subjectService.seedPlainCategory(entityManager, {
      entity: NumberSubject,
      seeds: NUMBER_SEEDS,
      slug: "number",
    });
    await this.seedGemstones(entityManager, colors);

    const elements = await this.seedElements(entityManager, {
      directions,
      operators,
      seasons,
      timesOfDay,
      worlds,
    });

    await this.seedCompositions(entityManager, { elements, operators });
  }
}
