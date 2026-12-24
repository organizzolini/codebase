import { Inject, Injectable } from "@nestjs/common";
import { DataSource } from "typeorm";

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
    {
      meanders,
      slugs,
    }: {
      meanders: readonly NumberedMeander[];
      slugs: readonly (readonly string[])[];
    },
  ): Promise<number> {
    await this.tagsService.addValues(manager, ids, slugs.flat());
    await this.drawWriteService.insert(
      manager,
      meanders,
      // A slug without a tag would be a null id, which the table refuses.
      slugs.map((held) => held.map((slug) => ids.get(slug) ?? null)),
    );

    return meanders.filter(({ isHardcoded }) => isHardcoded).length;
  }

  // 🌎 Public Methods

  /**
   * Draws every meander: replaces every row, a batch at a time, the pattern
   * links and views last. Others read the old ones until it commits.
   */
  public async run(): Promise<void> {
    const counts = await this.dataSource.transaction(async (manager) => {
      await this.drawWriteService.clear(manager);
      const ids = await this.tagsService.sync(manager);
      let hardcoded = 0;
      let total = 0;

      for await (const meanders of this.drawEnumerationService.batches()) {
        const slugs = meanders.map((meander) =>
          this.tagsService.toSlugs(meander),
        );
        hardcoded += await this.write(manager, ids, { meanders, slugs });
        total += meanders.length;
      }

      await this.drawWriteService.finish(manager, total);
      await this.patternsService.write(manager);

      return { enumerated: total - hardcoded, hardcoded, total };
    });

    await this.drawWriteService.vacuum();
    this.logger.log("✨ Generated every meander", undefined, counts);
  }
}
