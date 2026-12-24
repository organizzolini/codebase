import { Inject, Injectable } from "@nestjs/common";
import { DataSource } from "typeorm";

import {
  inMeanderWriteTransaction,
  Meander,
  MeanderawDatabaseService,
} from "@codebase/meanderaw-db";

import { CharacteristicsService } from "../../../characteristics/characteristics.service";
import { TagsService } from "../../../tags/tags.service";
import { DrawRecordService } from "../draw-record/draw-record.service";
import { DrawWriteService } from "../draw-write/draw-write.service";
import { PatternsService } from "../patterns/patterns.service";

import type { CodeDrawingOptions } from "./draw-code.types";
import type { MeanderRecord } from "@codebase/meanderaw-db";
import type { EntityManager } from "typeorm";

/**
 * Persists the meander a `--code` drawing names, as one tagged row. It is
 * recorded `isHardcoded: true`, since a person named it rather than a search.
 */
@Injectable()
export class DrawCodeService {
  // 🏗 Dependency Injection

  constructor(
    @Inject(CharacteristicsService)
    private readonly characteristicsService: CharacteristicsService,
    @Inject(DataSource) private readonly dataSource: DataSource,
    @Inject(DrawRecordService)
    private readonly drawRecordService: DrawRecordService,
    @Inject(DrawWriteService)
    private readonly drawWriteService: DrawWriteService,
    @Inject(MeanderawDatabaseService)
    private readonly databaseService: MeanderawDatabaseService,
    @Inject(PatternsService)
    private readonly patternsService: PatternsService,
    @Inject(TagsService)
    private readonly tagsService: TagsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The row this Code is stored in; one already there is left as it is. */
  private async store(
    manager: EntityManager,
    record: MeanderRecord,
  ): Promise<Meander> {
    const held = await manager.findOneBy(Meander, { code: record.code });

    return held ?? this.databaseService.save(record, manager);
  }

  /** Makes the meander link to its attributes' tags, adding values new to the graph. */
  private async tag(
    manager: EntityManager,
    { number }: Meander,
    record: MeanderRecord,
  ): Promise<void> {
    const ids = await this.tagsService.sync(manager);
    const slugs = this.tagsService.toSlugs(record);
    await this.tagsService.addValues(manager, ids, slugs);
    await this.drawWriteService.relink(
      manager,
      { number },
      // A slug without a tag would be a null id, which the table refuses.
      slugs.map((slug) => ids.get(slug) ?? null),
    );
  }

  // 🌎 Public Methods

  /**
   * Draws the one meander `options` names in one transaction: its row, its tags
   * and the pattern links, or nothing.
   */
  async draw(options: CodeDrawingOptions): Promise<Meander> {
    const { code, columns, repeats, rows } = options;
    const record = this.drawRecordService.record(
      code,
      { columns, repeats, rows },
      true,
    );

    return inMeanderWriteTransaction(this.dataSource, async (manager) => {
      await this.databaseService.syncCharacteristics(
        this.characteristicsService.catalog(),
        manager,
      );
      const meander = await this.store(manager, record);
      await this.tag(manager, meander, record);
      await this.drawWriteService.dropUnusedValueTags(manager);
      await this.patternsService.refreshTagsAndPatterns(manager);

      return meander;
    });
  }
}
