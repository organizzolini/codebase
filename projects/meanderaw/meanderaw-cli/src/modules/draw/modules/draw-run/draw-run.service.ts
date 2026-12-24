import { Inject, Injectable } from "@nestjs/common";

import { MeanderawDatabaseService } from "@codebase/meanderaw-db";
import { LoggerService } from "@codebase/observability";

import { AttributeCatalogService } from "../../../attributes/modules/attribute-catalog/attribute-catalog.service";
import { DrawWriteService } from "../draw-write/draw-write.service";

import { DrawEnumerationService } from "./modules/draw-enumeration/draw-enumeration.service";

import type { MeanderRecord } from "@codebase/meanderaw-db";
import type { EntityManager } from "typeorm";

/**
 * Executes a full draw run in one transaction on one connection: replaces the
 * meanders and their links, or changes nothing.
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

  /**
   * Writes a batch with its links, adding the values it is first to hold,
   * and returns how many of the batch are hardcoded.
   */
  private async write(
    manager: EntityManager,
    ids: Map<string, string>,
    linked: readonly { meander: MeanderRecord; slugs: readonly string[] }[],
  ): Promise<number> {
    const meanders = linked.map(({ meander }) => meander);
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

    return meanders.filter(({ isHardcoded }) => isHardcoded).length;
  }

  // 🌎 Public Methods

  /**
   * Replaces every meander, a batch at a time. Others read the old ones until
   * it commits.
   */
  public async run(): Promise<void> {
    const counts = await this.databaseService.inWriteTransaction(
      async (manager) => {
        await this.drawWriteService.clear(manager);
        const ids = await this.catalogService.sync(manager);
        let hardcoded = 0;
        let total = 0;

        for await (const meanders of this.drawEnumerationService.batches()) {
          const linked = meanders.map((meander) => ({
            meander,
            slugs: this.catalogService.toSlugs(meander),
          }));
          hardcoded += await this.write(manager, ids, linked);
          total += meanders.length;
        }

        await this.drawWriteService.dropUnusedValues(manager);

        return { enumerated: total - hardcoded, hardcoded, total };
      },
    );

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
