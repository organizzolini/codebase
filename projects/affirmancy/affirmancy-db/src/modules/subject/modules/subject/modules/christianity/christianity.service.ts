import { Injectable } from "@nestjs/common";

import { SubjectService } from "../../../../subject.service";

import { ANGELIC_CHOIR_SPHERE_SEEDS } from "./christianity.constants";
import { AngelicChoirSphere } from "./modules/angelic-choir-sphere/angelic-choir-sphere.entities";
import { ANGELIC_CHOIR_SEEDS } from "./modules/angelic-choir/angelic-choir.constants";
import { AngelicChoir } from "./modules/angelic-choir/angelic-choir.entities";
import { SIN_SEEDS } from "./modules/sin/sin.constants";
import { Sin } from "./modules/sin/sin.entities";
import { VIRTUE_SEEDS } from "./modules/virtue/virtue.constants";
import { Virtue } from "./modules/virtue/virtue.entities";

import type { SeedingService } from "../../../../../database/database.types";
import type { EntityManager } from "typeorm";

/**
 * Seeds the angelic choir, sin and virtue subjects and the angelic choir sphere
 * lookup. It links only within its own tables (a sin to its virtue, a choir to
 * its sphere), so it has no ordering constraint beyond `SubjectService.seed`.
 */
@Injectable()
export class ChristianityService implements SeedingService {
  // 🏗 Dependency Injection

  constructor(private readonly subjectService: SubjectService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Seeds the choir subjects with their Latin name and angelic choir sphere. */
  private async seedChoirs(
    entityManager: EntityManager,
  ): Promise<ReadonlyMap<string, AngelicChoir>> {
    const spheres = await this.subjectService.seedLookups(
      entityManager,
      AngelicChoirSphere,
      ANGELIC_CHOIR_SPHERE_SEEDS,
    );

    return this.subjectService.seedSubjects(
      entityManager,
      {
        columnsOf: (seed) => ({
          angelicChoirSphere: this.subjectService.requireRow(
            spheres,
            seed.angelicChoirSphere,
          ),
          latinName: seed.latinName,
        }),
        entity: AngelicChoir,
      },
      ANGELIC_CHOIR_SEEDS,
    );
  }

  /** Seeds the virtues, then the sins that each link to one. */
  private async seedSins(
    entityManager: EntityManager,
  ): Promise<ReadonlyMap<string, Sin>> {
    const virtues = await this.subjectService.seedSubjects(
      entityManager,
      { columnsOf: (seed) => ({ latinName: seed.latinName }), entity: Virtue },
      VIRTUE_SEEDS,
    );

    return this.subjectService.seedSubjects(
      entityManager,
      {
        columnsOf: (seed) => ({
          latinName: seed.latinName,
          virtue: this.subjectService.requireRow(virtues, seed.virtue),
        }),
        entity: Sin,
      },
      SIN_SEEDS,
    );
  }

  // 🌎 Public Methods

  /**
   * Loads sin, virtue and angelic choir subjects and lookups in the caller's
   * transaction, after the elements. Idempotent; never deletes.
   */
  public async seed(entityManager: EntityManager): Promise<void> {
    await this.seedSins(entityManager);
    await this.seedChoirs(entityManager);
  }
}
