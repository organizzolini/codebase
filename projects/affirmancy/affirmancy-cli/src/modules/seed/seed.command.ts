import { Injectable } from "@nestjs/common";
import { ModuleRef as ModuleReference } from "@nestjs/core";
import { Command, CommandRunner } from "nest-commander";
import { DataSource } from "typeorm";

import { LoggerService } from "@codebase/observability";

import { SEED_STEPS } from "./seed.constants";

import type { EntityManager } from "typeorm";

/**
 * Loads the grammar and every subject category into the database, in one
 * transaction. Running it again against a seeded database changes nothing, and
 * a failing step rolls the whole run back, so the database is never left
 * half-seeded.
 */
@Command({
  description:
    "Load the grammar and every subject into the database in one transaction; running it again changes nothing",
  name: "seed",
})
@Injectable()
export class SeedCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly logger: LoggerService,
    private readonly dataSource: DataSource,
    private readonly moduleReference: ModuleReference,
  ) {
    super();
    this.logger.setContext(SeedCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Counts the rows of every table the data source maps, which is what a step added when it grows. */
  private async countRows(entityManager: EntityManager): Promise<number> {
    let total = 0;

    for (const metadata of entityManager.dataSource.entityMetadatas) {
      total += await entityManager.getRepository(metadata.target).count();
    }

    return total;
  }

  // 🌎 Public Methods

  /**
   * Runs each seeding service in `SEED_STEPS` order through one transaction,
   * logging the rows each added; a service that throws is logged by name and
   * its error rethrown, which rolls the transaction back.
   */
  async run(): Promise<void> {
    await this.dataSource.transaction(async (entityManager) => {
      let previousTotal = await this.countRows(entityManager);
      const initialTotal = previousTotal;

      for (const step of SEED_STEPS) {
        this.logger.info(`🌱 Seeding ${step.name}`);

        try {
          await this.moduleReference
            .get(step.service, { strict: false })
            .seed(entityManager);
        } catch (error) {
          this.logger.error(`💥 Seeding ${step.name} failed`);
          throw error;
        }

        const total = await this.countRows(entityManager);

        this.logger.info(`✅ Seeded ${step.name}`, undefined, {
          count: total - previousTotal,
          total,
        });
        previousTotal = total;
      }

      this.logger.info("🌳 Seeded every module", undefined, {
        count: previousTotal - initialTotal,
        total: previousTotal,
      });
    });
  }
}
