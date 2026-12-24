import { Inject, Injectable } from "@nestjs/common";
import { DataSource } from "typeorm";

import { inMeanderWriteTransaction } from "@codebase/meanderaw-db";
import { LoggerService } from "@codebase/observability";

import { TagsService } from "../../../tags/tags.service";
import { DrawWriteService } from "../draw-write/draw-write.service";
import { PatternsService } from "../patterns/patterns.service";

import { DrawEnumerationService } from "./modules/draw-enumeration/draw-enumeration.service";

import type { NumberedMeander } from "./modules/draw-enumeration/draw-enumeration.types";
import type { EntityManager } from "typeorm";

/**
 * Executes a full draw run in one transaction on one connection: replaces the
 * meanders, their tags, and the pattern views, or changes nothing.
 */
@Injectable()
export class DrawRunService {
  // 🏗 Dependency Injection

  constructor(
    @Inject(DataSource) private readonly dataSource: DataSource,
    @Inject(DrawEnumerationService)
    private readonly drawEnumerationService: DrawEnumerationService,
    @Inject(DrawWriteService)
    private readonly drawWriteService: DrawWriteService,
    @Inject(PatternsService)
    private readonly patternsService: PatternsService,
    @Inject(TagsService)
    private readonly tagsService: TagsService,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(DrawRunService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Writes a batch with its tags, adding the value tags it is first to hold,
   * and returns how many of the batch are hardcoded.
   */
  private async write(
    manager: EntityManager,
    ids: Map<string, number>,
    tagged: readonly { meander: NumberedMeander; slugs: readonly string[] }[],
  ): Promise<number> {
    const meanders = tagged.map(({ meander }) => meander);
    await this.tagsService.addValues(
      manager,
      ids,
      tagged.flatMap(({ slugs }) => slugs),
    );
    await this.drawWriteService.insert(
      manager,
      meanders,
      tagged.map(({ meander, slugs }) => ({
        number: meander.number,
        tagIds: slugs.map((slug) => this.tagsService.id(ids, slug)),
      })),
    );

    return meanders.filter(({ isHardcoded }) => isHardcoded).length;
  }

  // 🌎 Public Methods

  /**
   * Replaces every meander, a batch at a time, pattern links and views last.
   * Others read the old ones until it commits.
   */
  public async run(): Promise<void> {
    const counts = await inMeanderWriteTransaction(
      this.dataSource,
      async (manager) => {
        await this.drawWriteService.clear(manager);
        const ids = await this.tagsService.sync(manager);
        let hardcoded = 0;
        let total = 0;

        for await (const meanders of this.drawEnumerationService.batches()) {
          const tagged = meanders.map((meander) => ({
            meander,
            slugs: this.tagsService.toSlugs(meander),
          }));
          hardcoded += await this.write(manager, ids, tagged);
          total += meanders.length;
        }

        await this.drawWriteService.pruneTagsAndRestartNumbering(
          manager,
          total,
        );
        await this.patternsService.refreshTagsAndPatterns(manager);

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
