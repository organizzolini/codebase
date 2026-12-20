import { Injectable } from "@nestjs/common";

import { SubjectService } from "../../../../../../subject.service";

import { KABBALAH_WORLD_SEEDS } from "./kabbalah-world.constants";
import { KabbalahWorld } from "./kabbalah-world.entities";

import type { SeedingService } from "../../../../../../../database/database.types";
import type { EntityManager } from "typeorm";

/**
 * Seeds the four Kabbalah world subjects. It runs before `ElementService.seed`,
 * whose elements link to the worlds seeded here.
 */
@Injectable()
export class KabbalahWorldService implements SeedingService {
  // 🏗 Dependency Injection

  constructor(private readonly subjectService: SubjectService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * Loads the Kabbalah world subjects in the caller's transaction, first of
   * the seeds. Idempotent; never deletes.
   */
  public async seed(entityManager: EntityManager): Promise<void> {
    await this.subjectService.seedSubjects(
      entityManager,
      { entity: KabbalahWorld },
      KABBALAH_WORLD_SEEDS,
    );
  }
}
