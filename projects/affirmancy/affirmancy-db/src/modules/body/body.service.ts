import { Injectable } from "@nestjs/common";

import { AstrologySign } from "../astrology/modules/astrology-sign/astrology-sign.entity";
import { SubjectService } from "../subject/subject.service";
import { requireRow } from "../subject/subject.utilities";

import { BODY_REGION_SEEDS } from "./body-region.constants";
import { BodyRegion } from "./body-region.entity";

import type { SeedingService } from "../database/database.types";
import type { EntityManager } from "typeorm";

/**
 * Seeds the body region subjects with the sign that rules each. It runs after
 * `AstrologyService.seed`, whose signs it reads by name with
 * `SubjectService.loadDetails`, and never imports its module.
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
   * Loads the body region subjects and typed rows in the caller's transaction,
   * after subjects and astrology. Idempotent; never deletes.
   */
  public async seed(entityManager: EntityManager): Promise<void> {
    const signs = await this.subjectService.loadDetails(
      entityManager,
      AstrologySign,
    );
    const subjects = await this.subjectService.seedSubjects(
      entityManager,
      "body-region",
      BODY_REGION_SEEDS,
    );

    for (const seed of BODY_REGION_SEEDS) {
      await this.subjectService.seedDetail(entityManager, {
        entity: BodyRegion,
        subject: requireRow(subjects, seed.name),
        values: { sign: requireRow(signs, seed.sign) },
      });
    }
  }
}
