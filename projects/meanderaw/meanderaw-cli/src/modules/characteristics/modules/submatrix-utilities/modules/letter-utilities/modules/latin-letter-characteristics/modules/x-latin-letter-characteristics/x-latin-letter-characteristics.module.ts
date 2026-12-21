import { Module } from "@nestjs/common";

import { LatinLetterCharacteristicsModule } from "../../latin-letter-characteristics.module";

import { XLatinLetterCharacteristicsService } from "./x-latin-letter-characteristics.service";
import { YLatinLetterCharacteristicsService } from "./y-latin-letter-characteristics.service";
import { ZLatinLetterCharacteristicsService } from "./z-latin-letter-characteristics.service";

/**
 * Provides and exports XLatinLetterCharacteristicsService, YLatinLetterCharacteristicsService, ZLatinLetterCharacteristicsService. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    XLatinLetterCharacteristicsService,
    YLatinLetterCharacteristicsService,
    ZLatinLetterCharacteristicsService,
  ],
  imports: [LatinLetterCharacteristicsModule],
  providers: [
    XLatinLetterCharacteristicsService,
    YLatinLetterCharacteristicsService,
    ZLatinLetterCharacteristicsService,
  ],
})
export class XLatinLetterCharacteristicsModule {}
