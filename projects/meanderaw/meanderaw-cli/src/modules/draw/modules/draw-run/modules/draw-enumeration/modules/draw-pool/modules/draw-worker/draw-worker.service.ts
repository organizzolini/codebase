import { Inject, Injectable } from "@nestjs/common";

import { CodeService, SymmetryService } from "@codebase/meanderaw-core";

import { TileEnumerationService } from "../../../../../../../../../enumeration/tile-enumeration.service";
import { DrawRecordService } from "../../../../../../../draw-record/draw-record.service";

import type { DrawWorkerItem } from "../../draw-pool.types";
import type { MeanderRecord, MeanderShape } from "@codebase/meanderaw-db";

/**
 * Spells one batch of a shape's orbit minima, or measures one batch of Codes into
 * database rows. This is the costly part of a draw run, so `DrawPoolService`
 * spreads it across threads.
 *
 * Nothing here touches the database or the pool, so the same code runs in a
 * worker thread or in-process.
 */
@Injectable()
export class DrawWorkerService {
  // 🏗 Dependency Injection

  constructor(
    @Inject(CodeService)
    private readonly codeService: CodeService,
    @Inject(DrawRecordService)
    private readonly drawRecordService: DrawRecordService,
    @Inject(SymmetryService)
    private readonly symmetryService: SymmetryService,
    @Inject(TileEnumerationService)
    private readonly tileEnumerationService: TileEnumerationService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Each mask's class representative, as the Code its row is stored under. */
  codes(shape: MeanderShape, masks: readonly number[]): string[] {
    return masks.map((mask) =>
      this.drawRecordService.canonicalCode(
        this.codeService.spell(
          this.symmetryService.canonicalTile(
            this.tileEnumerationService.tile(shape, mask),
          ),
        ),
        shape,
      ),
    );
  }

  /** Every item's meander as a row, in the order the items were given. */
  records(
    shape: MeanderShape,
    items: readonly DrawWorkerItem[],
  ): MeanderRecord[] {
    return items.map(({ code, isHardcoded }) =>
      this.drawRecordService.record(code, shape, isHardcoded),
    );
  }
}
