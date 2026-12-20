import { Module } from "@nestjs/common";

import { MeanderawDatabaseModule } from "@codebase/meanderaw-db";
import { LoggerModule } from "@codebase/observability";

import { CorpusModule } from "../../../corpus/corpus.module";

import { DrawRunService } from "./draw-run.service";
import { DrawEnumerationModule } from "./modules/draw-enumeration/draw-enumeration.module";
import { DrawIndexModule } from "./modules/draw-index/draw-index.module";

/**
 * Owns the full draw run: corpus ingestion, budgeted enumeration, index pages,
 * and aggregate count rebuilds.
 */
@Module({
  controllers: [],
  exports: [DrawRunService],
  imports: [
    CorpusModule,
    DrawEnumerationModule,
    DrawIndexModule,
    LoggerModule,
    MeanderawDatabaseModule,
  ],
  providers: [DrawRunService],
})
export class DrawRunModule {}
