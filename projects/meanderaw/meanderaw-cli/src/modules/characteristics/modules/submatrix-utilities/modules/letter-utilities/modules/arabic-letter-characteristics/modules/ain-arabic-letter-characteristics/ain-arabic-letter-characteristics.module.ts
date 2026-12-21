import { Module } from "@nestjs/common";

import { ArabicLetterCharacteristicsModule } from "../../arabic-letter-characteristics.module";

import { AinArabicLetterCharacteristicsService } from "./ain-arabic-letter-characteristics.service";
import { AlefArabicLetterCharacteristicsService } from "./alef-arabic-letter-characteristics.service";
import { BehArabicLetterCharacteristicsService } from "./beh-arabic-letter-characteristics.service";

/**
 * Provides and exports AinArabicLetterCharacteristicsService, AlefArabicLetterCharacteristicsService, BehArabicLetterCharacteristicsService. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    AinArabicLetterCharacteristicsService,
    AlefArabicLetterCharacteristicsService,
    BehArabicLetterCharacteristicsService,
  ],
  imports: [ArabicLetterCharacteristicsModule],
  providers: [
    AinArabicLetterCharacteristicsService,
    AlefArabicLetterCharacteristicsService,
    BehArabicLetterCharacteristicsService,
  ],
})
export class AinArabicLetterCharacteristicsModule {}
