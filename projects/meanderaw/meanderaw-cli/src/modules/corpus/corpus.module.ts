import { Module } from "@nestjs/common";

import { CodeModule } from "@codebase/meanderaw-core";
import { MeanderawDatabaseModule } from "@codebase/meanderaw-db";

import { CharacteristicsModule } from "../characteristics/characteristics.module";
import { EnumerationModule } from "../enumeration/enumeration.module";

import { CorpusService } from "./corpus.service";
import { HistoricalCorpusModule } from "./modules/historical-corpus/historical-corpus.module";

/**
 * Registers `CorpusService`: the generic decoder, Characteristic computation,
 * meander database, and enumeration that decides which historical entries
 * must be preserved.
 */
@Module({
  controllers: [],
  exports: [CorpusService, HistoricalCorpusModule],
  imports: [
    CharacteristicsModule,
    CodeModule,
    MeanderawDatabaseModule,
    EnumerationModule,
    HistoricalCorpusModule,
  ],
  providers: [CorpusService],
})
export class CorpusModule {}
