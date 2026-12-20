import { Injectable } from "@nestjs/common";

import { SubjectService } from "../../../../../../subject.service";

import { SOLFEGGIO_SEEDS } from "./solfeggio.constants";
import { Solfeggio } from "./solfeggio.entities";

import type { SeedingService } from "../../../../../../../database/database.types";
import type { EntityManager } from "typeorm";

/**
 * Seeds the Solfeggio subjects with their tone columns. It runs before
 * `ChakraService.seed`, whose chakras link to the tones seeded here, and
 * before `MusicService.seed`, which reads them by name.
 */
@Injectable()
export class SolfeggioService implements SeedingService {
  // 🏗 Dependency Injection

  constructor(private readonly subjectService: SubjectService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * Loads the Solfeggio subjects in the caller's transaction, before the
   * chakras. Idempotent; never deletes.
   */
  public async seed(entityManager: EntityManager): Promise<void> {
    await this.subjectService.seedSubjects(
      entityManager,
      {
        columnsOf: (seed) => ({
          intervalEmoji: seed.intervalEmoji,
          intervalName: seed.intervalName,
          modeName: seed.modeName,
          pitch: seed.pitch,
          ratioDenominator: seed.ratioDenominator,
          ratioNumerator: seed.ratioNumerator,
          tonalFunction: seed.tonalFunction,
        }),
        entity: Solfeggio,
      },
      SOLFEGGIO_SEEDS,
    );
  }
}
