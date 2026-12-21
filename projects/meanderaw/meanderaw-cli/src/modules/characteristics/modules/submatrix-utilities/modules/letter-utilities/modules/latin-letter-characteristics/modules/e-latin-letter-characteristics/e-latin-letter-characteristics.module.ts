import { Module } from "@nestjs/common";

import { LatinLetterCharacteristicsModule } from "../../latin-letter-characteristics.module";

import { ELatinLetterCharacteristicsService } from "./e-latin-letter-characteristics.service";
import { FLatinLetterCharacteristicsService } from "./f-latin-letter-characteristics.service";
import { HLatinLetterCharacteristicsService } from "./h-latin-letter-characteristics.service";

/**
 * Provides and exports ELatinLetterCharacteristicsService, FLatinLetterCharacteristicsService, HLatinLetterCharacteristicsService. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    ELatinLetterCharacteristicsService,
    FLatinLetterCharacteristicsService,
    HLatinLetterCharacteristicsService,
  ],
  imports: [LatinLetterCharacteristicsModule],
  providers: [
    ELatinLetterCharacteristicsService,
    FLatinLetterCharacteristicsService,
    HLatinLetterCharacteristicsService,
  ],
})
export class ELatinLetterCharacteristicsModule {}
