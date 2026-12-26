import { Inject, Injectable } from "@nestjs/common";

import { MeanderawDatabaseService } from "@codebase/meanderaw-db";
import { LoggerService } from "@codebase/observability";

import { AttributeCatalogService } from "../../../attributes/modules/attribute-catalog/attribute-catalog.service";
import { DrawWriteService } from "../draw-write/draw-write.service";

import { DRAW_PROGRESS_INTERVAL_MILLISECONDS } from "./draw-run.constants";
import { DrawEnumerationService } from "./modules/draw-enumeration/draw-enumeration.service";

import type { MeanderRecord } from "@codebase/meanderaw-db";
import type { DataSource, EntityManager } from "typeorm";

/**
 * Executes a full draw run: replaces the meanders and their links, committing
 * a batch at a time while other writers wait.
 */
@Injectable()
export class DrawRunService {
  // 🏗 Dependency Injection

  constructor(
    @Inject(MeanderawDatabaseService)
    private readonly databaseService: MeanderawDatabaseService,
    @Inject(DrawEnumerationService)
    private readonly drawEnumerationService: DrawEnumerationService,
    @Inject(DrawWriteService)
    private readonly drawWriteService: DrawWriteService,
    @Inject(AttributeCatalogService)
    private readonly catalogService: AttributeCatalogService,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(DrawRunService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Commits one step of a draw, which the analytical copies wait to read. */
  private async commit<Result>(
    dataSource: DataSource,
    work: (manager: EntityManager) => Promise<Result>,
  ): Promise<Result> {
    return dataSource.transaction(async (manager) => {
      const result = await work(manager);
      await this.drawWriteService.dropChangeMarks(manager);

      return result;
    });
  }

  /** Logs how far a draw has come, out of its estimate. */
  private logProgress(
    written: number,
    estimate: number,
    startedAt: number,
  ): void {
    this.logger.log("⏳ Drawing meanders", undefined, {
      estimate,
      minutes: Math.round((Date.now() - startedAt) / 6000) / 10,
      percent: Math.floor((100 * written) / estimate),
      written,
    });
  }

  /**
   * Commits a batch with its links, adding the values it is first to hold,
   * and returns how many of the batch are hardcoded.
   */
  private async write(
    dataSource: DataSource,
    ids: Map<string, string>,
    meanders: readonly MeanderRecord[],
  ): Promise<number> {
    const linked = meanders.map((meander) => ({
      meander,
      slugs: this.catalogService.toSlugs(meander),
    }));
    await this.commit(dataSource, async (manager) => {
      await this.catalogService.addValues(
        manager,
        ids,
        linked.flatMap(({ slugs }) => slugs),
      );
      await this.drawWriteService.insert(
        manager,
        linked.map(({ meander, slugs }) => ({
          attributeIds: slugs.map((slug) =>
            this.catalogService.attributeId(ids, slug),
          ),
          meander,
        })),
      );
    });

    return meanders.filter(({ isHardcoded }) => isHardcoded).length;
  }

  // 🌎 Public Methods

  /**
   * Replaces every meander, committing each batch. A failure leaves the batches
   * before it, and the next draw starts over.
   */
  public async run(): Promise<void> {
    const estimate = this.drawEnumerationService.estimate();
    this.logger.log("🏁 Started a draw", undefined, { estimate });
    // This transaction holds the writers' lock while others commit each batch.
    const counts = await this.databaseService.inWriteTransaction(
      async (manager) => {
        const startedAt = Date.now();
        const ids = await this.commit(manager.dataSource, async (batch) => {
          await this.drawWriteService.lockIngest(batch);
          await this.databaseService.clear(batch);

          return this.catalogService.sync(batch);
        });
        let hardcoded = 0;
        let loggedAt = startedAt;
        let total = 0;

        for await (const meanders of this.drawEnumerationService.batches()) {
          hardcoded += await this.write(manager.dataSource, ids, meanders);
          total += meanders.length;

          if (Date.now() - loggedAt >= DRAW_PROGRESS_INTERVAL_MILLISECONDS) {
            loggedAt = Date.now();
            // Fails now, not at the end, if the lock's connection is gone.
            await manager.query("SELECT 1");
            this.logProgress(total, estimate, startedAt);
          }
        }

        // Marks the one change the analytical copies refresh from.
        await this.drawWriteService.dropUnusedValues(manager);

        return { enumerated: total - hardcoded, hardcoded, total };
      },
    );
    this.logger.log("🧽 Vacuuming the finished draw", undefined, {
      total: counts.total,
    });

    try {
      await this.drawWriteService.vacuum();
    } catch (error) {
      // The draw is committed, so failing here would only redraw it all.
      // Postgres reclaims what this left on its own, later.
      this.logger.warn("🧹 Skipped the vacuum after a draw", undefined, {
        error: String(error),
      });
    }
    this.logger.log("✨ Generated every meander", undefined, counts);
  }
}
