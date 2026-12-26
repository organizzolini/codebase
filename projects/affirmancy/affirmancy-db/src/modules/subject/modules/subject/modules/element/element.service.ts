import { Injectable } from "@nestjs/common";

import { SubjectService } from "../../../../subject.service";
import { KabbalahWorld } from "../kabbalah/modules/kabbalah-world/kabbalah-world.entities";

import { ELEMENT_COMPOSITION_SEEDS, ELEMENT_SEEDS } from "./element.constants";
import { COLOR_SEEDS } from "./modules/color/color.constants";
import { Color } from "./modules/color/color.entities";
import { GEMSTONE_SEEDS } from "./modules/color/modules/gemstone/gemstone.constants";
import { Gemstone } from "./modules/color/modules/gemstone/gemstone.entities";
import { Direction } from "./modules/direction/direction.entities";
import {
  DIRECTION_SEEDS,
  ELEMENT_OPERATOR_SEEDS,
  SEASON_SEEDS,
  TIME_OF_DAY_SEEDS,
} from "./modules/element/element-lookup.constants";
import { Element } from "./modules/element/element.entities";
import { ElementComposition } from "./modules/element/modules/element-composition/element-composition.entities";
import { ElementOperator } from "./modules/element/modules/element-operator/element-operator.entities";
import { METAL_SEEDS } from "./modules/metal/metal.constants";
import { Metal } from "./modules/metal/metal.entities";
import { NumberSubject } from "./modules/number-subject/number-subject.entities";
import { NUMBER_SEEDS } from "./modules/number-subject/number.constants";
import { Season } from "./modules/season/season.entities";
import { TimeOfDay } from "./modules/time-of-day/time-of-day.entities";

import type { SeedingService } from "../../../../../database/database.types";
import type { EntityManager } from "typeorm";

/**
 * Seeds the element, color, metal, gemstone and number subjects with their
 * lookups (season, time of day, direction, element operator). It runs after
 * `KabbalahWorldService.seed`, whose worlds it reads by name, and before
 * `AstrologyService.seed`, whose signs and planets link to the elements and
 * metals seeded here.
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
      const element = this.subjectService.requireRow(
        links.elements,
        seed.element,
      );
      const values = {
        firstElement: this.subjectService.requireRow(
          links.elements,
          seed.firstElement,
        ),
        operator: this.subjectService.requireRow(
          links.operators,
          seed.operator,
        ),
        secondElement: this.subjectService.requireRow(
          links.elements,
          seed.secondElement,
        ),
      };
      const existingRow = await repository.findOne({
        loadRelationIds: true,
        where: { element: { id: element.id } },
      });

      if (
        existingRow !== null &&
        !this.subjectService.differsFrom(existingRow, values)
      ) {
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
    return this.subjectService.seedSubjects(
      entityManager,
      {
        columnsOf: (seed) => ({
          direction: this.subjectService.linkedRow(
            links.directions,
            seed.direction,
          ),
          operator: this.subjectService.linkedRow(
            links.operators,
            seed.operator,
          ),
          season: this.subjectService.linkedRow(links.seasons, seed.season),
          timeOfDay: this.subjectService.linkedRow(
            links.timesOfDay,
            seed.timeOfDay,
          ),
          world: this.subjectService.linkedRow(links.worlds, seed.world),
        }),
        entity: Element,
      },
      ELEMENT_SEEDS,
    );
  }

  /** Seeds the gemstone subjects with their color and birth month. */
  private async seedGemstones(
    entityManager: EntityManager,
    links: { readonly colors: ReadonlyMap<string, Color> },
  ): Promise<ReadonlyMap<string, Gemstone>> {
    return this.subjectService.seedSubjects(
      entityManager,
      {
        columnsOf: (seed) => ({
          color: this.subjectService.requireRow(links.colors, seed.color),
          month: seed.month,
        }),
        entity: Gemstone,
      },
      GEMSTONE_SEEDS,
    );
  }

  // 🌎 Public Methods

  /**
   * Loads the lookups and element, color, metal, gemstone and number subjects
   * in the caller's transaction, after the Kabbalah worlds. Idempotent; never
   * deletes.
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
    const worlds = await this.subjectService.loadSubjects(
      entityManager,
      KabbalahWorld,
    );
    const colors = await this.subjectService.seedSubjects(
      entityManager,
      { entity: Color },
      COLOR_SEEDS,
    );

    await this.subjectService.seedSubjects(
      entityManager,
      { entity: Metal },
      METAL_SEEDS,
    );
    await this.subjectService.seedSubjects(
      entityManager,
      { entity: NumberSubject },
      NUMBER_SEEDS,
    );
    await this.seedGemstones(entityManager, { colors });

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
