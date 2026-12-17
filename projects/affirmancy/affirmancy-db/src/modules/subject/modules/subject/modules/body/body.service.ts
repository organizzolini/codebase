import { Injectable } from "@nestjs/common";

import { SubjectService } from "../../../../subject.service";
import { requireRow } from "../../subject.utilities";
import { AstrologySign } from "../astrology/modules/astrology-sign/astrology-sign.entities";

import { BODY_REGION_SEEDS } from "./body-region.constants";
import { BodyRegion } from "./body-region.entities";

import type { SeedingService } from "../../../../../database/database.types";
import type { EntityManager } from "typeorm";

/**
 * Seeds the body region subjects with the sign that rules each. It runs after
 * `AstrologyService.seed`, whose signs it reads by name with
 * `SubjectService.loadSubjects`, and never imports its module.
 */
@Injectable()
export class BodyService implements SeedingService {
  // 🏗 Dependency Injection

  constructor(private readonly subjectService: SubjectService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * Loads the body region subjects in the caller's transaction,
   * after astrology. Idempotent; never deletes.
   */
  public async seed(entityManager: EntityManager): Promise<void> {
    const signs = await this.subjectService.loadSubjects(
      entityManager,
      AstrologySign,
    );

    await this.subjectService.seedSubjects(
      entityManager,
      {
        columnsOf: (seed) => ({
          sign: requireRow(signs, seed.sign),
        }),
        entity: BodyRegion,
      },
      BODY_REGION_SEEDS,
    );
  }
}
