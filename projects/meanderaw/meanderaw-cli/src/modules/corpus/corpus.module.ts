import { Module } from "@nestjs/common";

import { DrawRecordModule } from "../draw/modules/draw-record/draw-record.module";
import { EnumerationModule } from "../enumeration/enumeration.module";

import { CorpusService } from "./corpus.service";
import { HistoricalCorpusModule } from "./modules/historical-corpus/historical-corpus.module";

/**
 * Registers `CorpusService`: the generic decoder and enumeration that decide
 * which historical entries must be preserved, and name them.
 */
@Module({
  controllers: [],
  exports: [CorpusService, HistoricalCorpusModule],
  imports: [DrawRecordModule, EnumerationModule, HistoricalCorpusModule],
  providers: [CorpusService],
})
export class CorpusModule {}
