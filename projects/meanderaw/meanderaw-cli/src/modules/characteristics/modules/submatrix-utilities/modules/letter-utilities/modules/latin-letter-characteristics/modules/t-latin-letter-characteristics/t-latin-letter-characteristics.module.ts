import { Module } from "@nestjs/common";

import { LatinLetterCharacteristicsModule } from "../../latin-letter-characteristics.module";

import { TLatinLetterCharacteristicsService } from "./t-latin-letter-characteristics.service";
import { ULatinLetterCharacteristicsService } from "./u-latin-letter-characteristics.service";
import { WLatinLetterCharacteristicsService } from "./w-latin-letter-characteristics.service";

/**
 * Provides and exports TLatinLetterCharacteristicsService, ULatinLetterCharacteristicsService, WLatinLetterCharacteristicsService. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    TLatinLetterCharacteristicsService,
    ULatinLetterCharacteristicsService,
    WLatinLetterCharacteristicsService,
  ],
  imports: [LatinLetterCharacteristicsModule],
  providers: [
    TLatinLetterCharacteristicsService,
    ULatinLetterCharacteristicsService,
    WLatinLetterCharacteristicsService,
  ],
})
export class TLatinLetterCharacteristicsModule {}
