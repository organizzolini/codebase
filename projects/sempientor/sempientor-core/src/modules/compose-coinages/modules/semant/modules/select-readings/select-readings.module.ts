import { Module } from "@nestjs/common";

import { SelectReadingsService } from "./select-readings.service";

/**
 * Registers the reading selection service, which groups dictionary entries,
 * selects morpheme readings, and aligns synthesizer verdicts.
 */
@Module({
  controllers: [],
  exports: [SelectReadingsService],
  imports: [],
  providers: [SelectReadingsService],
})
export class SelectReadingsModule {}
