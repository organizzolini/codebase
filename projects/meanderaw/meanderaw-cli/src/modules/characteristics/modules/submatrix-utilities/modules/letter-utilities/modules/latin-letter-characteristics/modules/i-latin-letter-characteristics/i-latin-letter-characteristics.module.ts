import { Module } from "@nestjs/common";

import { LatinLetterCharacteristicsModule } from "../../latin-letter-characteristics.module";

import { ILatinLetterCharacteristicsService } from "./i-latin-letter-characteristics.service";
import { LLatinLetterCharacteristicsService } from "./l-latin-letter-characteristics.service";
import { MLatinLetterCharacteristicsService } from "./m-latin-letter-characteristics.service";

/**
 * Provides and exports ILatinLetterCharacteristicsService, LLatinLetterCharacteristicsService, MLatinLetterCharacteristicsService. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    ILatinLetterCharacteristicsService,
    LLatinLetterCharacteristicsService,
    MLatinLetterCharacteristicsService,
  ],
  imports: [LatinLetterCharacteristicsModule],
  providers: [
    ILatinLetterCharacteristicsService,
    LLatinLetterCharacteristicsService,
    MLatinLetterCharacteristicsService,
  ],
})
export class ILatinLetterCharacteristicsModule {}
