import { Inject, Injectable } from "@nestjs/common";

import { Meander, MeanderawDatabaseService } from "@codebase/meanderaw-db";

import { AttributesService } from "../../../attributes/attributes.service";
import { AttributeCatalogService } from "../../../attributes/modules/attribute-catalog/attribute-catalog.service";
import { DrawRecordService } from "../draw-record/draw-record.service";
import { DrawWriteService } from "../draw-write/draw-write.service";

import type { CodeDrawingOptions } from "./draw-code.types";
import type { MeanderRecord } from "@codebase/meanderaw-db";
import type { EntityManager } from "typeorm";

/**
 * Persists the meander a `--code` drawing names, as one linked row. It is
 * recorded `isHardcoded: true`, since a person named it rather than a search.
 */
@Injectable()
export class DrawCodeService {
  // 🏗 Dependency Injection

  constructor(
    @Inject(AttributesService)
    private readonly attributesService: AttributesService,
    @Inject(DrawRecordService)
    private readonly drawRecordService: DrawRecordService,
    @Inject(DrawWriteService)
    private readonly drawWriteService: DrawWriteService,
    @Inject(MeanderawDatabaseService)
    private readonly databaseService: MeanderawDatabaseService,
    @Inject(AttributeCatalogService)
    private readonly catalogService: AttributeCatalogService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Makes the meander link to its attributes, adding values new to the table. */
  private async link(
    manager: EntityManager,
    meander: Meander,
    record: MeanderRecord,
  ): Promise<void> {
    const ids = await this.catalogService.sync(manager);
    const slugs = this.catalogService.toSlugs(record);
    await this.catalogService.addValues(manager, ids, slugs);
    // Saving the relation inserts the links it lacks and deletes the others.
    await manager.save(Meander, {
      attributes: slugs.map((slug) => ({
        id: this.catalogService.attributeId(ids, slug),
      })),
      id: meander.id,
    });
  }

  /** The row this Code is stored in; one already there is left as it is. */
  private async store(
    manager: EntityManager,
    record: MeanderRecord,
  ): Promise<Meander> {
    const held = await manager.findOneBy(Meander, { code: record.code });

    return held ?? this.databaseService.save(record, manager);
  }

  // 🌎 Public Methods

  /**
   * Draws the one meander `options` names in one transaction: its row and its
   * links, or nothing.
   */
  async draw(options: CodeDrawingOptions): Promise<Meander> {
    const { code, columns, repeats, rows } = options;
    const record = this.drawRecordService.record(
      code,
      { columns, repeats, rows },
      true,
    );

    return this.databaseService.inWriteTransaction(async (manager) => {
      await this.databaseService.syncCharacteristics(
        this.attributesService.characteristicRows(),
        manager,
      );
      const meander = await this.store(manager, record);
      await this.link(manager, meander, record);
      await this.drawWriteService.dropUnusedValues(manager);

      return meander;
    });
  }
}
