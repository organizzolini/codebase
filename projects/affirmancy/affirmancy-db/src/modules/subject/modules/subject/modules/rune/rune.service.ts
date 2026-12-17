import { Injectable } from "@nestjs/common";

import { SubjectService } from "../../../../subject.service";
import { requireRow } from "../../../../subject.utilities";

import { RuneAett } from "./modules/rune-aett/rune-aett.entities";
import { RUNE_SEEDS } from "./modules/rune/rune.constants";
import { Rune } from "./modules/rune/rune.entities";
import { RUNE_AETT_SEEDS } from "./rune.constants";

import type { SeedingService } from "../../../../../database/database.types";
import type { EntityManager } from "typeorm";

/** Seeds the rune subjects with their letter and the aett lookup each belongs to. */
@Injectable()
export class RuneService implements SeedingService {
  // 🏗 Dependency Injection

  constructor(private readonly subjectService: SubjectService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * Loads the aett lookup and the rune subjects in the caller's transaction.
   * Idempotent; never deletes.
   */
  public async seed(entityManager: EntityManager): Promise<void> {
    const aetts = await this.subjectService.seedLookups(
      entityManager,
      RuneAett,
      RUNE_AETT_SEEDS,
    );

    await this.subjectService.seedSubjects(
      entityManager,
      {
        columnsOf: (seed) => ({
          aett: requireRow(aetts, seed.aett),
          letter: seed.letter,
        }),
        entity: Rune,
      },
      RUNE_SEEDS,
    );
  }
}
