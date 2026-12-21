import { Module } from "@nestjs/common";

import { ArabicLetterCharacteristicsModule } from "../../arabic-letter-characteristics.module";

import { TahArabicLetterCharacteristicsService } from "./tah-arabic-letter-characteristics.service";
import { WawArabicLetterCharacteristicsService } from "./waw-arabic-letter-characteristics.service";
import { YehArabicLetterCharacteristicsService } from "./yeh-arabic-letter-characteristics.service";

/**
 * Provides and exports TahArabicLetterCharacteristicsService, WawArabicLetterCharacteristicsService, YehArabicLetterCharacteristicsService. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    TahArabicLetterCharacteristicsService,
    WawArabicLetterCharacteristicsService,
    YehArabicLetterCharacteristicsService,
  ],
  imports: [ArabicLetterCharacteristicsModule],
  providers: [
    TahArabicLetterCharacteristicsService,
    WawArabicLetterCharacteristicsService,
    YehArabicLetterCharacteristicsService,
  ],
})
export class TahArabicLetterCharacteristicsModule {}
