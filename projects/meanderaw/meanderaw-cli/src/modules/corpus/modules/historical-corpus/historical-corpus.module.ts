import { Module } from "@nestjs/common";

import { HistoricalCorpusService } from "./historical-corpus.service";

/**
 * Provides and exports HistoricalCorpusService, which reads every drawing the repository committed.
 */
@Module({
  controllers: [],
  exports: [HistoricalCorpusService],
  imports: [],
  providers: [HistoricalCorpusService],
})
export class HistoricalCorpusModule {}
