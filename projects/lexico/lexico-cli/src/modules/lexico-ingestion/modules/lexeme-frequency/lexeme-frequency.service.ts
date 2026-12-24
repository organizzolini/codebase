import { Injectable } from "@nestjs/common";
import { InjectEntityManager } from "@nestjs/typeorm";
import { EntityManager } from "typeorm";

import { refreshLexemeFrequencies } from "@codebase/lexico-db";
import { LoggerService } from "@codebase/observability";

/**
 * Keeps each lemma's library frequency in step with the ingested literature.
 */
@Injectable()
export class LexemeFrequencyService {
  // 🏗 Dependency Injection

  constructor(
    @InjectEntityManager()
    private readonly entityManager: EntityManager,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(LexemeFrequencyService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * Recounts every lemma's frequency and logs how many lemmas changed.
   */
  public async refresh(): Promise<void> {
    const changedLexemes = await refreshLexemeFrequencies(this.entityManager);
    this.logger.info("🔢 Refreshed lemma frequencies", undefined, {
      changedLexemes,
    });
  }
}
