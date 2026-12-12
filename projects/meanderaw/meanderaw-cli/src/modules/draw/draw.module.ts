import { Module } from "@nestjs/common";

import {
  CodeModule,
  DrawingModule,
  GeometryModule,
  SymmetryModule,
} from "@codebase/meanderaw-core";
import { MeanderawDatabaseModule } from "@codebase/meanderaw-db";

import { CharacteristicsModule } from "../characteristics/characteristics.module";
import { EnumerationModule } from "../enumeration/enumeration.module";

import { DrawCommand } from "./draw.command";
import { CorpusModule } from "./modules/corpus/corpus.module";
import { DrawCodeService } from "./modules/draw-code/draw-code.service";
import { DrawEnumerationService } from "./modules/draw-enumeration/draw-enumeration.service";
import { DrawPoolService } from "./modules/draw-enumeration/modules/draw-pool/draw-pool.service";
import { DrawWorkerService } from "./modules/draw-enumeration/modules/draw-pool/modules/draw-worker/draw-worker.service";
import { DrawIndexService } from "./modules/draw-index/draw-index.service";
import { DrawRecordService } from "./modules/draw-record/draw-record.service";

/**
 * Registers the `draw` command and the services it runs: enumeration,
 * `--code` persistence, and the index pages. Every import serves one pipeline
 * that decodes, renders, measures, and persists each Code.
 */
@Module({
  controllers: [],
  exports: [DrawCommand],
  imports: [
    CorpusModule,
    CharacteristicsModule,
    MeanderawDatabaseModule,
    CodeModule,
    EnumerationModule,
    DrawingModule,
    SymmetryModule,
    GeometryModule,
  ],
  providers: [
    DrawCodeService,
    DrawCommand,
    DrawEnumerationService,
    DrawIndexService,
    DrawPoolService,
    DrawRecordService,
    DrawWorkerService,
  ],
})
export class DrawModule {}
